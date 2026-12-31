import { ChainLabel } from '../contracts/ChainLabel';
import { AccountsService, BrowserAccount } from '../../services/AccountsService';
import { BrowserIntent, IntentsService } from '../../services/IntentsService';
import { WalletService } from '@core/www/services/WalletService';
import { IntentData } from '../../../models/IntentData';
import { WriterData } from '../../../models/WriterData';
import { IntentReview } from './IntentReview';
import { ContractsClient } from '../../clients/ContractsClient';
import { SimulationClient } from '../../clients/SimulationClient';
import type { AiAssistantCtr } from '../../compos/AiAssistant/AiAssistantCtr';
import type { TIntent, TIntentAccount } from '@dequanto/txs/agents/IntentsAgent';
import { IntentPlan, PreparedAction } from './IntentPlan';
import { EventFragment } from '@dequanto/abi/fragments';
import di from 'a-di';
import { Web3ClientFactory } from '@dequanto/clients/Web3ClientFactory';
import { TxDataBuilder } from '@dequanto/txs/TxDataBuilder';
import { TxWriter } from '@dequanto/txs/TxWriter';
import type { TEth } from '@dequanto/models/TEth';
import { GasClient } from '../../clients/GasClient';
import { $bigint } from '@dequanto/utils/$bigint';
import { $config } from '@dequanto/utils/$config';

export class IntentPageCtr {
    model = {
        busy: true,
        error: '',
        key: '',
        source: '',
        intent: null,
        request: null as BrowserIntent,
        calls: [] as ReturnType<typeof IntentReview.decode>[],
        grouped: false,
        senderLocked: false,
        started: false,
        nextNumber: 1,
        editable: false,
        changing: false,
        deleting: false,
        deleteError: '',
        editingIndex: -1,
        editError: '',
        accounts: [] as TIntentAccount[],
        sender: '',
        signer: '',
        route: 'eoa',
        senderAccount: null as BrowserAccount,
        senderChanged: false,
        routeError: '',
        direct: false,
        review: null as { tx: TEth.TxLike },
        plan: null as PreparedAction,
        planError: '',
        preparing: false,
        delay: '',
        salt: '',
        predecessor: '',
        done: false,
        simulation: { busy: false, error: '', results: [] },
        traces: { busy: false, error: '', results: [] },
        progress: [] as { label: string, value: string }[],
        chain: '',
        platform: '',
        network: '',
        raw: '',
        wallet: '',
        senderMatches: false,
        chainMatches: false,
        senderCheck: 'Not checked',
        chainCheck: 'Not checked',
        submitting: false,
        submissionStatus: '',
        submissionError: '',
        transactionHash: '' as TEth.Hex | '',
        receipt: null as TEth.TxReceipt,
        syncError: '',
        syncing: false,
        gasBusy: false,
        gasError: '',
        gasPriceError: '',
        ethPriceError: '',
        gasFrom: '',
        gasEstimate: null as number | null,
        gasPrice: null as bigint | null,
        ethPrice: null as number | null,
        gasUsd: null as number | null
    };
    private client = new IntentsService();
    private saving = Promise.resolve();
    private service = di.resolve(WalletService);
    private abort = new AbortController();
    private checkId = 0;
    private analysisId = 0;
    private submittedIntent: BrowserIntent;
    private gasClient = new GasClient();
    private gasCheckId = 0;

    @mask.deco.refCompo('UiConfirmDialog')
    confirmation: { open(): void };

    @mask.deco.refCompo('UiDialog')
    dialog: { open(): void };

    @mask.deco.slotPrivate()
    confirmDelete() {
        this.confirmation.open();
    }

    @mask.deco.slotPrivate()
    async confirmed() {
        const m = this.model;
        if (m.changing || m.submitting || m.syncing || m.syncError || m.done || !m.request || this.abort.signal.aborted) {
            return;
        }
        m.deleting = true;
        m.changing = true;
        m.deleteError = '';
        try {
            await this.client.removeIntent(m.request);
            if (!this.abort.signal.aborted) {
                ruta.navigate('/intents');
            }
        } catch (error) {
            m.deleteError = error.message;
        } finally {
            m.deleting = false;
            m.changing = false;
        }
    }

    @mask.deco.slotPrivate()
    showProgress() {
        this.dialog.open();
    }

    @mask.deco.slotPrivate()
    async submit() {
        if (this.model.editingIndex >= 0 || this.model.changing || !this.model.direct || this.model.submitting || this.model.syncing
            || this.model.done || (this.model.transactionHash && (!this.model.started || this.model.syncError)) || !this.model.intent || this.abort.signal.aborted) {
            return;
        }
        this.model.transactionHash = '';
        this.model.receipt = null;
        this.model.submitting = true;
        this.model.submissionError = '';
        this.model.syncError = '';
        this.model.submissionStatus = 'Checking wallet...';
        this.submittedIntent = this.model.request;
        this.dialog.open();
        let writer: TxWriter;
        let hashSaved: Promise<void> = Promise.resolve();
        try {
            await this.checkWallet();
            this.requireMatchingWallet();
            const { provider, account: address, info } = this.service.connected;
            const { tx } = this.model.review;
            const pending = await this.client.getIntent(this.model.key, { signal: this.abort.signal, refresh: true });
            if (!this.model.direct || JSON.stringify(pending, null, 2) !== this.model.raw) {
                throw new Error('Intent changed. Refresh before submitting.');
            }
            await this.service.wallet.useProvider(info.uuid ?? info.rdns);
            const client = await Web3ClientFactory.getAsync(Number(BigInt(tx.chainId)), { web3: provider });
            client.wallet = this.service.wallet;
            const account = { address };
            const builder = new TxDataBuilder(client, account, { ...tx });
            this.model.submissionStatus = 'Preparing transaction...';
            await Promise.all([builder.ensureGas(), builder.ensureNonce()]);
            await this.checkWallet();
            this.requireMatchingWallet();
            if (!this.model.direct || tx !== this.model.review.tx || this.service.connected.provider !== provider || this.service.connected.account !== address
                || (await this.service.wallet.getProvider())?.provider !== provider) {
                throw new Error('Wallet changed. Review the transaction and try again.');
            }
            this.model.submissionStatus = 'Confirm the transaction in your wallet.';
            writer = TxWriter.create(client, builder, account);
            writer.send({ retries: 0, timeout: false });
            writer.onSent.then(hash => {
                const transactionHash = hash || writer.tx?.hash;
                if (transactionHash) {
                    this.model.transactionHash = transactionHash as TEth.Hex;
                    this.model.submissionStatus = 'Transaction submitted. Waiting for confirmation...';
                    hashSaved = this.saveSubmission();
                }
            }, () => {});
            const receipt = await writer.onCompleted;
            await hashSaved;
            await this.completeSubmission(receipt);
        } catch (error) {
            await hashSaved;
            const receipt = error.receipt ?? writer?.receipt;
            const hash = receipt?.transactionHash ?? error.transactionHash ?? writer?.tx?.hash;
            if (hash && !this.model.transactionHash) {
                this.model.transactionHash = hash;
                await this.saveSubmission();
            }
            if (receipt) {
                await this.completeSubmission(receipt);
            } else {
                this.model.submissionStatus = this.model.transactionHash
                    ? 'Transaction submitted. Confirmation could not be completed.'
                    : 'Transaction was not submitted.';
                this.model.submissionError = error.message || 'Transaction submission failed.';
            }
        } finally {
            this.model.submitting = false;
        }
    }

    private requireMatchingWallet() {
        if (this.abort.signal.aborted || !this.model.wallet || !this.model.senderMatches || !this.model.chainMatches) {
            throw new Error('Connect the expected sender on the intent network before submitting.');
        }
    }

    private async completeSubmission(receipt: TEth.TxReceipt) {
        this.model.receipt = receipt;
        this.model.transactionHash = receipt.transactionHash;
        const succeeded = receipt.status != null && BigInt(receipt.status) === 1n;
        this.model.submissionStatus = succeeded ? 'Transaction confirmed.' : 'Transaction reverted.';
        if (!succeeded) {
            this.model.submissionError = 'The transaction was mined but execution failed.';
        }
        await this.saveSubmission();
    }

    @mask.deco.slotPrivate()
    async retrySave() {
        if (this.model.submitting || this.model.syncing || !this.model.transactionHash) {
            return;
        }
        await this.saveSubmission();
    }

    private async saveSubmission() {
        this.model.syncing = true;
        this.model.syncError = '';
        try {
            // Do not abort result reporting when the user leaves the page after broadcasting.
            const request = this.submittedIntent;
            const child = request.type === 'group' ? request.intents.find(item => !item.transactionHash) : null;
            const { group } = await this.client.submitIntent(request, {
                transactionHash: this.model.transactionHash as TEth.Hex,
                ...(child ? { childKey: child.key } : {}),
                ...(child || this.model.senderLocked || this.model.senderChanged ? { directSender: this.model.sender } : {}),
                ...(this.model.receipt ? { receipt: this.model.receipt } : {})
            });
            if (group && !this.abort.signal.aborted) {
                this.present({ ...group, source: request.source });
            }
        } catch (error) {
            this.model.syncError = 'Unable to save the transaction result: ' + (error.message || 'HTTP request failed.');
        } finally {
            this.model.syncing = false;
        }
    }

    onRenderStart(model, ctx) {
        this.model.key = ctx.params.key;
        this.service.on('connected', this.checkWallet);
        this.service.on('onProviders', this.checkWallet);
        this.service.wallet.factory.on('onChainChanged', this.checkWallet);
        void this.loadIntent();
    }
    @mask.deco.slotPrivate()
    retry() {
        this.client.invalidate();
        void this.loadIntent();
    }

    async loadIntent() {
        this.model.busy = true;
        this.model.error = '';
        try {
            const intent = await this.client.getIntent(this.model.key, { signal: this.abort.signal });
            this.present(intent);
        } catch (error) {
            if (!this.abort.signal.aborted) {
                this.model.error = error.message;
            }
        } finally {
            this.model.busy = false;
        }
    }

    private present(request: BrowserIntent) {
        const m = this.model;
        const items = request.type === 'group' ? request.intents : [request];
        const next = request.type === 'group' ? request.intents.findIndex(item => !item.transactionHash) : 0;
        const intent = items[next] ?? items[0];
        if (!intent?.tx) {
            throw new Error('Empty transaction request.');
        }
        const state = request.submission;
        const account = state?.account ?? request.account ?? intent.account;
        m.plan = null;
        m.planError = '';
        m.delay = state?.delay == null ? '' : String(state.delay);
        m.salt = state?.salt ?? '';
        m.predecessor = state?.predecessor ?? '';
        m.source = request.source;
        m.request = request;
        m.senderLocked = IntentData.senderLocked(request);
        m.intent = intent;
        m.grouped = request.type === 'group';
        m.started = request.type === 'group' && request.intents.some(item => !!item.transactionHash);
        m.done = next < 0;
        m.nextNumber = next + 1;
        m.editable = m.grouped && !state && !m.started;
        m.chain = intent.tx.chainId == null ? 'Not specified' : BigInt(intent.tx.chainId).toString();
        m.platform = m.chain;
        try {
            m.platform = $config.getWeb3Options(Number(m.chain)).platform;
        } catch {
            // Keep the numeric chain when no network is configured.
        }
        m.network = ChainLabel.name(m.platform);
        m.calls = items.map(IntentReview.decode).map(call => ({ ...call, open: call.index === next }));
        m.raw = JSON.stringify(request, null, 2);
        if (m.progress.length) {
            m.progress = [];
        }
        if (state) {
            for (const [label, value] of [
                ['Action', state.action], ['Safe transaction', state.safeTxHash],
                ['Confirmations', state.confirmations == null ? null : state.confirmations + ' / ' + (state.threshold ?? '?')],
                ['Operation', state.operationId], ['Scheduled by', state.scheduleTransactionHash],
                ['Delay', state.delay == null ? null : state.delay + ' seconds'],
                ['Earliest execution', state.readyAt ? new Date(state.readyAt * 1000).toLocaleString() : null],
                ['Transaction', state.transactionHash]
            ]) {
                if (value) {
                    m.progress.push({ label, value });
                }
            }
        }
        const address = account?.address ?? intent.tx.from;
        const type = account?.type ?? (m.grouped ? 'safe' : 'eoa');
        m.senderChanged = false;
        m.senderAccount = address ? { address, name: 'Intent sender', type } : null;
        if (address && !state) {
            try {
                const saved = new AccountsService().list().find(x => x.type === type
                    && x.address.toLowerCase() === address.toLowerCase() && (!x.platform || x.platform === m.platform));
                if (saved) {
                    m.senderAccount = account?.operator ? { ...m.senderAccount, name: saved.name } : saved;
                }
            } catch {
                // An unavailable local address book must not block the original intent.
            }
        }
        if (!state && request.draft) {
            const { sender, delay, salt, predecessor } = request.draft;
            Object.assign(m, { delay, salt, predecessor });
            if (sender) {
                m.senderAccount = sender;
                m.senderChanged = true;
            }
        }
        if (request.type === 'group' && request.directSender) {
            m.senderAccount = { type: 'eoa', address: request.directSender, name: 'Group sender' };
            m.senderChanged = true;
        }
        this.applySender();
        void this.resolveLabels(request);
    }

    private async resolveLabels(request: TIntent) {
        try {
            const contracts = await new ContractsClient().list({ signal: this.abort.signal });
            if (request !== this.model.request || this.abort.signal.aborted) {
                return;
            }
            for (const call of this.model.calls) {
                const match = contracts.find(x => x.platform === this.model.platform
                    && x.address?.toLowerCase() === call.tx.to?.toLowerCase());
                if (match?.name) {
                    call.target = match.name;
                }
            }
        } catch {
            // Installed contract names are optional.
        }
    }

    @mask.deco.slotPrivate()
    selectSender() {
        const m = this.model;
        m.senderChanged = true;
        m.delay = '';
        m.salt = '';
        m.predecessor = '';
        this.applySender();
        void this.save();
    }

    private save(reset = false) {
        const m = this.model;
        if (m.started || m.request.submission || m.submitting) {
            return;
        }
        const sender = m.senderChanged ? m.senderAccount : undefined;
        const draft = reset ? undefined : { sender, delay: m.delay, salt: m.salt, predecessor: m.predecessor };
        // Serialize edits so a slower response cannot overwrite a more recent change.
        m.changing = true;
        const task = this.saving.then(async () => {
            try {
                const saved = await this.client.save({ ...m.request, draft }, m.request.draft);
                m.request = saved;
                m.raw = JSON.stringify(saved, null, 2);
                m.editError = '';
                if (reset) {
                    this.present(saved);
                }
            } catch (error) {
                m.editError = error.message;
            } finally {
                if (this.saving === task) {
                    m.changing = false;
                }
            }
        });
        this.saving = task;
        return task;
    }

    private applySender() {
        const m = this.model;
        const account = m.request.submission?.account ?? m.request.account ?? m.intent.account;
        m.plan = null;
        m.planError = '';
        m.preparing = false;
        m.sender = m.senderAccount?.address ?? '';
        m.route = m.senderAccount?.type ?? 'eoa';
        m.routeError = '';
        if (!AccountsService.validAddress(m.sender)) {
            m.routeError = 'Enter a valid sender address.';
        } else if (m.route === 'contract') {
            m.routeError = 'Select a saved Safe or Timelock from your address book.';
        } else if (!['safe', 'eoa', 'timelock'].includes(m.route)) {
            m.routeError = 'This account type is not supported for intent submission.';
        }
        if (m.senderLocked) {
            try {
                IntentData.checkSender(m.request, m.senderAccount);
            } catch (error) {
                m.routeError = error.message;
            }
        }
        m.direct = m.route === 'eoa' && !m.request.submission && !m.routeError;
        const tx = { ...m.intent.tx, from: m.sender };
        if ((m.grouped && m.direct) || m.sender.toLowerCase() !== m.intent.tx.from?.toLowerCase()) {
            // Recompute sender-dependent fields while retaining any explicit fee caps.
            delete tx.nonce;
            delete tx.gas;
            delete tx.gasLimit;
        }
        m.review = { tx };
        m.accounts = !m.senderChanged && account && account.address === m.sender && account.type === m.route
            ? IntentReview.accounts(account)
            : [{ type: m.route as TIntentAccount['type'], address: m.sender as TEth.Address }];
        if (m.senderAccount?.operatorId && !m.routeError) {
            try {
                const path = new AccountsService().resolveOperators(m.senderAccount, m.platform);
                const route = path.map(x => x.type).join('/');
                if (!['safe/eoa', 'timelock/eoa', 'timelock/safe/eoa'].includes(route)) {
                    throw new Error('Unsupported operator chain for intent submission.');
                }
                m.accounts = path.map(x => ({ type: x.type as TIntentAccount['type'], address: x.address }));
            } catch (error) {
                m.routeError = error.message;
            }
        }
        const leaf = m.accounts.at(-1);
        m.signer = leaf?.type === 'eoa' ? leaf.address : '';
        this.analysisId++;
        for (const panel of [m.simulation, m.traces]) {
            panel.busy = false;
            panel.error = '';
            if (panel.results.length) {
                panel.results = [];
            }
        }
        void this.checkWallet();
    }

    @mask.deco.slotPrivate()
    toggleCall(_event, index: number) {
        const call = this.model.calls[index];
        call.open = !call.open;
    }

    @mask.deco.slotPrivate()
    resetSender() {
        return this.save(true);
    }

    @mask.deco.slotPrivate()
    exportCalls() {
        const { chain, calls, key } = this.model;
        const transactions = calls.map(({ tx, value, data }) => ({ to: tx.to, value, data }));
        const file = JSON.stringify({ version: '1.0', chainId: chain, createdAt: Date.now(), meta: { name: key }, transactions }, null, 2);
        const link = document.createElement('a');
        link.href = URL.createObjectURL(new Blob([file], { type: 'application/json' }));
        link.download = 'intent-' + key + '.json';
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    }

    @mask.deco.slotPrivate()
    expand(_event, open: boolean) {
        for (const call of this.model.calls) {
            call.open = open;
        }
    }

    @mask.deco.slotPrivate()
    editArguments(_event, index: number) {
        const m = this.model;
        if (m.changing || m.submitting || m.transactionHash || m.request.submission) {
            return;
        }
        m.editError = '';
        if (index >= 0) {
            for (const arg of m.calls[index].args) {
                arg.input.value = arg.value;
                arg.input.error = '';
            }
        }
        m.editingIndex = index;
    }

    @mask.deco.slotPrivate()
    async saveArguments() {
        const m = this.model;
        const call = m.calls[m.editingIndex];
        if (!call || m.changing || m.submitting || m.transactionHash || m.request.submission) {
            return;
        }
        const inputs = call.args.map(arg => arg.input);
        m.editError = '';
        try {
            WriterData.encode(call.abi, inputs);
            m.changing = true;
            const updated = await this.client.updateArguments(m.request, {
                callKey: call.key, originalData: call.data, values: inputs.map(input => input.value)
            });
            if (!this.abort.signal.aborted) {
                m.editingIndex = -1;
                this.refreshCalls(updated);
            }
        } catch (error) {
            if (!inputs.some(input => input.error)) {
                m.editError = error.message;
            }
        } finally {
            m.changing = false;
        }
    }

    private refreshCalls(updated: BrowserIntent) {
        const m = this.model;
        const items = updated.type === 'group' ? updated.intents : [updated];
        const open = new Set(m.calls.filter(call => call.open).map(call => call.key));
        m.request = updated;
        m.senderLocked = IntentData.senderLocked(updated);
        m.intent = items[0];
        m.raw = JSON.stringify(updated, null, 2);
        m.calls = items.map(IntentReview.decode).map(call => ({ ...call, open: open.has(call.key) }));
        this.applySender();
        void this.resolveLabels(updated);
    }

    @mask.deco.slotPrivate()
    async move(_event, index: number, offset: number) {
        const m = this.model;
        if (m.editingIndex >= 0 || !m.editable || m.changing || m.submitting) {
            return;
        }
        const keys = m.calls.map(x => x.key);
        const [key] = keys.splice(index, 1);
        if (offset) {
            keys.splice(index + offset, 0, key);
        }
        m.changing = true;
        m.editError = '';
        try {
            const updated = await this.client.updateGroup(m.request, keys);
            if (!this.abort.signal.aborted) {
                this.refreshCalls(updated);
            }
        } catch (error) {
            m.editError = error.message;
        } finally {
            m.changing = false;
        }
    }

    @mask.deco.slotPrivate()
    async analyze(_event, trace: boolean) {
        const m = this.model;
        const panel = trace ? m.traces : m.simulation;
        if (panel.busy || m.routeError || m.done || m.submitting) {
            return;
        }
        panel.busy = true;
        panel.error = '';
        const calls = m.calls.filter(call => !call.transactionHash);
        const id = this.analysisId;
        try {
            const results = await new SimulationClient().batch(m.platform, m.sender,
                calls.map(call => ({ to: call.tx.to, value: call.value, data: call.data })), trace, this.abort.signal);
            if (id !== this.analysisId || this.abort.signal.aborted) {
                return;
            }
            panel.results = calls.map((call, i) => ({
                call, tx: { ...call.tx, from: m.sender }, result: results[i],
                status: !results[i] ? 'Skipped' : results[i].success ? 'Success' : 'Failed'
            }));
        } catch (error) {
            if (id === this.analysisId) {
                panel.error = error.message;
            }
        } finally {
            if (id === this.analysisId) {
                panel.busy = false;
            }
        }
    }

    @mask.deco.slotPrivate()
    askAi() {
        const assistant = mask.Compo.find(mask.Compo.closest(this, 'App'), 'AiAssistant') as unknown as AiAssistantCtr;
        const { key, calls, accounts, chain } = this.model;
        void assistant.open({
            type: 'transaction', id: key,
            data: { chain, accounts, calls: calls.map(({ tx, name, args, value }) => ({ tx, name, args, value })) },
            suggestedQuestions: ['Explain these calls in order.', 'Which approvals and transfers are requested?', 'How do these calls depend on each other?']
        });
    }

    private checkWallet = async () => {
        const id = ++this.checkId;
        this.gasCheckId++;
        this.model.plan = null;
        this.model.planError = '';
        this.model.preparing = false;
        this.model.gasBusy = this.model.direct;
        const connected = this.service.connected;
        this.model.wallet = '';
        this.model.senderMatches = false;
        this.model.chainMatches = false;
        this.model.senderCheck = 'Connect a wallet';
        this.model.chainCheck = 'Connect a wallet';
        if (!connected.provider || !this.model.intent) {
            void this.checkGas();
            return;
        }
        this.model.senderCheck = 'Checking account...';
        this.model.chainCheck = 'Checking network...';
        try {
            const [accounts, chainId] = await Promise.all([
                connected.provider.request({ method: 'eth_accounts' }),
                connected.provider.request({ method: 'eth_chainId' })
            ]);
            if (id !== this.checkId || this.abort.signal.aborted) {
                return;
            }
            const selected = connected.account;
            const authorized = accounts.some(account => account.toLowerCase() === selected?.toLowerCase());
            this.model.wallet = authorized ? selected : '';
            this.model.senderMatches = authorized && selected.toLowerCase() === this.model.signer.toLowerCase();
            this.model.chainMatches = this.model.intent.tx.chainId != null && BigInt(chainId) === BigInt(this.model.intent.tx.chainId);
            this.model.senderCheck = !authorized ? 'No authorized account selected' : !this.model.signer ? 'Operator not specified' : selected.toLowerCase() === this.model.signer.toLowerCase() ? 'Matches expected sender' : 'Wrong account connected';
            this.model.chainCheck = this.model.intent.tx.chainId == null ? 'Intent network not specified' : BigInt(chainId) === BigInt(this.model.intent.tx.chainId) ? 'Correct network (' + BigInt(chainId) + ')' : 'Wrong network (' + BigInt(chainId) + ')';
        } catch {
            if (id !== this.checkId || this.abort.signal.aborted) {
                return;
            }
            this.model.senderCheck = 'Unable to verify wallet';
            this.model.chainCheck = 'Unable to verify network';
        }
        if (!this.model.direct && this.model.chainMatches && this.model.wallet && !this.model.routeError && !this.model.done) {
            await this.preparePlan(id);
        }
        void this.checkGas();
    };

    private async preparePlan(id: number) {
        const m = this.model;
        const { provider, account: wallet } = this.service.connected;
        m.preparing = true;
        m.planError = '';
        try {
            const account = m.accounts.reduceRight<TIntentAccount>((operator, node) =>
                operator ? { ...node, operator } : { ...node }, undefined);
            if (m.signer && !m.senderMatches) {
                throw new Error('Connect the expected operator.');
            }
            const calls = m.calls.filter(call => !call.transactionHash).map(x => ({ to: x.tx.to as TEth.Address, data: x.data as TEth.Hex, value: x.value }));
            const plan = await IntentPlan.prepare(provider, m.platform, Number(m.chain), wallet, account, calls,
                m.request.submission, m.delay === '' ? undefined : Number(m.delay),
                m.salt as TEth.Hex || undefined, m.predecessor as TEth.Hex || undefined);
            if (id !== this.checkId || this.abort.signal.aborted) {
                return;
            }
            m.plan = plan;
            m.salt = plan.state.salt ?? '';
            if (plan.state.delay != null) {
                m.delay = String(plan.state.delay);
            }
            m.senderMatches = true;
            m.senderCheck = plan.mined ? 'Receipt available for review'
                : plan.state.action.startsWith('safe-') ? 'Safe owner verified'
                : plan.state.action === 'timelock-execute' ? 'Executor verified' : 'Proposer verified';
        } catch (error) {
            if (id === this.checkId) {
                m.planError = error.message;
                m.senderMatches = false;
            }
        } finally {
            if (id === this.checkId) {
                m.preparing = false;
            }
        }
    }

    @mask.deco.slotPrivate()
    refreshPlan() {
        void this.save();
        void this.checkWallet();
    }

    @mask.deco.slotPrivate()
    async performAction() {
        const m = this.model;
        const plan = m.plan;
        if (m.editingIndex >= 0 || !plan || plan.waiting || m.submitting || m.changing || m.done || m.direct || m.preparing) {
            return;
        }
        const { provider, account } = this.service.connected;
        const state = { ...plan.state };
        m.submitting = true;
        m.planError = '';
        let sent = plan.mined;
        try {
            const [addresses, chain, pending] = await Promise.all([
                provider.request({ method: 'eth_accounts' }),
                provider.request({ method: 'eth_chainId' }),
                this.client.getIntent(m.key, { signal: this.abort.signal, refresh: true })
            ]);
            if (plan !== m.plan || provider !== this.service.connected.provider || account !== this.service.connected.account
                || !addresses.some(x => x.toLowerCase() === account.toLowerCase()) || Number(chain) !== Number(m.chain)
                || JSON.stringify(pending, null, 2) !== m.raw || this.abort.signal.aborted) {
                throw new Error('Request or wallet changed. Refresh before signing.');
            }
            this.requireMatchingWallet();
            if (plan.sign) {
                await plan.sign();
                m.plan = null;
                m.editable = false;
                await this.client.submitIntent(m.request, { submission: plan.state });
                await this.loadIntent();
                return;
            }
            if (!sent) {
                sent = await provider.request({
                    method: 'eth_sendTransaction',
                    params: [{ from: account, to: plan.tx.to, data: plan.tx.data, value: '0x0' }]
                });
                state.transactionHash = sent;
                state.status = 'submitted';
                m.plan = { state, mined: sent, label: 'Check transaction receipt' };
                await this.client.submitIntent(m.request, { submission: state });
                await this.loadIntent();
                return;
            }
            const receipt = await provider.request({ method: 'eth_getTransactionReceipt', params: [sent] });
            if (!receipt) {
                throw new Error('Waiting for confirmation. Check again after the next block.');
            }
            state.transactionHash = sent;
            if (Number(receipt.status) !== 1) {
                state.status = 'failed';
            } else if (state.account.type === 'timelock' && state.action !== 'timelock-execute') {
                const topic = EventFragment.from('CallScheduled(bytes32,uint256,address,uint256,bytes,bytes32,uint256)').topicHash;
                if (!receipt.logs.some(log => log.address.toLowerCase() === m.sender.toLowerCase()
                    && log.topics[0] === topic && log.topics[1] === state.operationId)) {
                    throw new Error('Receipt does not contain this scheduled operation.');
                }
                const block = await provider.request({ method: 'eth_getBlockByNumber', params: [receipt.blockNumber, false] });
                state.readyAt = Number(block.timestamp) + state.delay;
                state.status = 'scheduled';
            } else {
                state.status = 'executed';
            }
            const executed = state.status === 'executed';
            await this.client.submitIntent(m.request, { submission: state, receipt: executed ? receipt : undefined });
            if (executed) {
                m.done = true;
                m.transactionHash = sent;
                m.plan = null;
            } else {
                await this.loadIntent();
            }
        } catch (error) {
            m.planError = error.message;
        } finally {
            m.submitting = false;
        }
    }

    @mask.deco.slotPrivate()
    async checkGas() {
        const id = ++this.gasCheckId;
        const intent = this.model.intent;
        if (this.model.done || (!this.model.direct && !this.model.plan?.tx) || !intent || this.abort.signal.aborted) {
            return;
        }
        Object.assign(this.model, {
            gasBusy: true, gasError: '', gasPriceError: '', ethPriceError: '',
            gasEstimate: null, gasPrice: null, ethPrice: null, gasUsd: null,
            gasFrom: this.model.direct ? this.model.sender : this.model.wallet
        });
        const current = () => id === this.gasCheckId && !this.abort.signal.aborted;
        try {
            const {
                estimate,
                gasPrice,
                ethPrice,
                estimateError,
                gasPriceError,
                ethPriceError
            } = await this.gasClient.getQuote({
                chainId: intent.tx.chainId,
                from: this.model.gasFrom,
                to: this.model.plan?.tx?.to ?? intent.tx.to,
                data: this.model.plan?.tx?.data ?? this.model.calls[this.model.nextNumber - 1].data,
                value: this.model.plan?.tx?.value ?? this.model.calls[this.model.nextNumber - 1].value
            }, { signal: this.abort.signal });

            if (!current()) {
                return;
            }

            this.model.gasEstimate = estimate ? Number(estimate.gas) : null;
            this.model.gasError = estimateError?.message ?? '';


            this.model.gasPrice = gasPrice ? BigInt(gasPrice.price) : null;
            this.model.gasPriceError = gasPriceError?.message ?? '';

            if (ethPrice) {
                this.model.ethPrice = ethPrice.price;
                if (estimate && gasPrice) {
                    const fee = $bigint.toEther(BigInt(estimate.gas) * BigInt(gasPrice.price), 18) * ethPrice.price;
                    this.model.gasUsd = fee;
                }
            }

            this.model.ethPriceError = ethPriceError?.message ?? '';

        } catch (error) {
            if (current()) {
                this.model.gasError = error.message || String(error);
            }
        } finally {
            if (current()) {
                this.model.gasBusy = false;
            }
        }
    }
    dispose() {
        this.abort.abort();
        this.checkId++;
        this.service.off('connected', this.checkWallet);
        this.service.off('onProviders', this.checkWallet);
        this.service.wallet.factory.off('onChainChanged', this.checkWallet);
    }
}

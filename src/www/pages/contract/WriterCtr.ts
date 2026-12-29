import { IntentsService, IntentSource } from '../../services/IntentsService';
import { IntentReview } from '../intent/IntentReview';
import { FunctionFragment } from '@dequanto/abi/fragments';
import di from 'a-di';
import { WalletService } from '../../services/WalletService';
import { GasClient } from '../../clients/GasClient';
import { Web3ClientFactory } from '@dequanto/clients/Web3ClientFactory';
import { TxDataBuilder } from '@dequanto/txs/TxDataBuilder';
import { TxWriter } from '@dequanto/txs/TxWriter';
import type { TEth } from '@dequanto/models/TEth';
import type { TAbiItem } from '@dequanto/types/TAbi';
import { WriterData, WriterInput } from '../../../models/WriterData';

interface WriterTransaction {
    from: TEth.Address;
    to: TEth.Address;
    chainId: number;
    data: TEth.Hex;
    value: string;
}

export class WriterCtr {
    @mask.deco.attr()
    abi: TAbiItem;

    @mask.deco.attr()
    address: TEth.Address;

    @mask.deco.attr({ name: 'chain-id', type: 'number' })
    chainId: number;

    @mask.deco.refCompo('#writer-progress')
    dialog: { open(): void };

    @mask.deco.refElement('.writer-batches')
    batches: HTMLElement;

    model = {
        choices: [] as { key: string, preview: string, source: IntentSource, label: string }[],
        listing: false, appending: false, batchMessage: '', batchUrl: '', batchStatus: '',
        inputs: [] as WriterInput[], payable: false, value: '0', error: '',
        wallet: '', chainMatches: false, walletStatus: 'Connect a wallet', networkStatus: '',
        reviewing: false, submitting: false, tx: null as WriterTransaction,
        gasBusy: false, gas: null as number, gasPrice: null as bigint, gasError: '', priceError: '',
        status: '', hash: '', receipt: null as TEth.TxReceipt, submissionError: ''
    };
    scope = { writer: this.model };
    private service = di.resolve(WalletService);
    private intents = new IntentsService();
    private gasClient = new GasClient();
    private abort = new AbortController();
    private revision = 0;
    private walletCheck = 0;

    onRenderStart() {
        this.model.inputs = WriterData.inputs(this.abi);
        this.model.payable = this.abi.stateMutability === 'payable';
        this.model.networkStatus = `Required chain: ${this.chainId}`;
        this.service.on('connected', this.walletChanged);
        this.service.on('onProviders', this.walletChanged);
        this.service.wallet.factory.on('onChainChanged', this.walletChanged);
        void this.checkWallet();
    }

    private walletChanged = () => {
        this.invalidate();
        void this.checkWallet();
    };

    @mask.deco.slotPrivate()
    edit() {
        this.invalidate();
        this.model.error = '';
        this.model.batchUrl = '';
        try {
            WriterData.encode(this.abi, this.model.inputs);
        } catch {
            // Per-field errors are displayed while editing.
        }
    }

    private invalidate() {
        this.revision++;
        if (!this.model.submitting && !this.model.hash) {
            this.model.tx = null;
            this.model.gas = null;
            this.model.gasPrice = null;
            this.model.gasError = '';
            this.model.priceError = '';
            this.model.gasBusy = false;
        }
    }

    private async checkWallet() {
        const id = ++this.walletCheck;
        const { provider, account } = this.service.connected;
        Object.assign(this.model, { wallet: '', chainMatches: false, walletStatus: 'Connect a wallet', networkStatus: `Required chain: ${this.chainId}` });
        if (!provider || !account) {
            return;
        }
        try {
            const [accounts, chain] = await Promise.all([
                provider.request({ method: 'eth_accounts' }), provider.request({ method: 'eth_chainId' })
            ]);
            if (id !== this.walletCheck || this.abort.signal.aborted) {
                return;
            }
            const authorized = accounts.some(address => address.toLowerCase() === account.toLowerCase());
            this.model.wallet = authorized ? account : '';
            this.model.walletStatus = authorized ? 'Account verified' : 'Account is not authorized';
            this.model.chainMatches = BigInt(chain) === BigInt(this.chainId);
            this.model.networkStatus = this.model.chainMatches ? `Network verified (${this.chainId})` : `Switch wallet to chain ${this.chainId}`;
        } catch (error) {
            if (id === this.walletCheck && !this.abort.signal.aborted) {
                this.model.walletStatus = error.message || 'Unable to verify wallet';
            }
        }
    }

    private requireWallet(tx?: WriterTransaction) {
        if (this.abort.signal.aborted || !this.model.wallet || !this.model.chainMatches
            || (tx && tx.from.toLowerCase() !== this.model.wallet.toLowerCase())) {
            throw new Error('Connect the reviewed account on the contract network before submitting.');
        }
    }

    private buildCall() {
        if (this.abi.type !== 'function' || this.abi.stateMutability === 'view' || this.abi.stateMutability === 'pure' || this.abi.constant) {
            throw new Error('Select a writable function.');
        }
        if (!/^0x[\da-f]{40}$/i.test(this.address)) {
            throw new Error('A valid contract address is required.');
        }
        const data = WriterData.encode(this.abi, this.model.inputs);
        const value = this.model.payable ? this.model.value.trim() : '0';
        if (!/^\d+$/.test(value) || BigInt(value) >= 2n ** 256n) {
            throw new Error('Native value must be a non-negative integer in wei.');
        }
        return { to: this.address, chainId: this.chainId, data, value: BigInt(value).toString() };
    }

    @mask.deco.slotPrivate()
    async showBatches(event: MouseEvent) {
        const m = this.model;
        if (m.appending || m.submitting || m.hash || m.reviewing) {
            return;
        }
        m.error = '';
        const rect = (event.target as HTMLElement).closest('button').getBoundingClientRect();
        const menu = this.batches;
        const above = innerHeight - rect.bottom < 300 && rect.top > innerHeight / 2;
        menu.style.top = above ? 'auto' : rect.bottom + 6 + 'px';
        menu.style.bottom = above ? innerHeight - rect.top + 6 + 'px' : 'auto';
        menu.style.left = Math.max(12, Math.min(rect.left, innerWidth - 392)) + 'px';
        menu.style.maxHeight = Math.min(360, (above ? rect.top : innerHeight - rect.bottom) - 18) + 'px';
        menu.showPopover();
        if (m.listing) {
            return;
        }
        m.listing = true;
        m.batchMessage = '';
        if (m.choices.length) {
            m.choices = [];
        }
        try {
            const { entries, warning } = await this.intents.list({ signal: this.abort.signal });
            m.batchMessage = warning;
            const choices = [];
            for (const { source, intent: item } of entries) {
                if (item.submission || (item.type !== 'group' && item.parentIntent != null)) {
                    continue;
                }
                const calls = item.type === 'group' ? item.intents : [item];
                if (!calls.length || calls.some(x => (source === 'server' && !x.tx.from) || Number(x.tx.chainId) !== this.chainId)) {
                    continue;
                }
                const preview = calls.slice(0, 3).map(IntentReview.decode)
                    .map(call => call.target + '.' + call.name);
                if (calls.length > 3) {
                    preview.push('+' + (calls.length - 3) + ' more');
                }
                choices.push({ key: item.key, source, label: source === 'local' ? 'Browser' : 'Server', preview: preview.join(' · ') });
            }
            if (choices.length) {
                m.choices = choices;
            } else {
                m.batchMessage = 'No pending intents on this network.';
            }
        } catch (error) {
            m.batchMessage = error.message;
        } finally {
            m.listing = false;
        }
    }

    @mask.deco.slotPrivate()
    async appendCall(_event, key?: string, source?: IntentSource) {
        const m = this.model;
        if (m.appending || m.submitting || m.hash || m.reviewing) {
            return;
        }
        this.batches.hidePopover();
        m.appending = true;
        m.batchUrl = '';
        m.error = '';
        try {
            const call = this.buildCall();
            const abi = FunctionFragment.from(this.abi).format('full');
            if (key) {
                const group = await this.intents.store(source).appendCall(key, { ...call, abi });
                m.batchStatus = 'Added to batch.';
                m.batchUrl = IntentsService.href(source, group.key);
            } else {
                const sender = m.chainMatches && m.wallet ? m.wallet as TEth.Address : undefined;
                const intent = this.intents.local.create({ ...call, abi }, sender);
                m.batchStatus = 'Intent saved in this browser.';
                m.batchUrl = IntentsService.href('local', intent.key);
            }
        } catch (error) {
            m.error = error.message || String(error);
        } finally {
            m.appending = false;
        }
    }

    @mask.deco.slotPrivate()
    async review(event?: Event) {
        event?.preventDefault();
        if (this.model.reviewing || this.model.appending || this.model.submitting || this.model.hash) {
            return;
        }
        this.invalidate();
        const revision = this.revision;
        this.model.reviewing = true;
        this.model.error = '';
        try {
            const call = this.buildCall();
            await this.checkWallet();
            this.requireWallet();
            if (revision !== this.revision) {
                return;
            }
            this.model.tx = { ...call, from: this.model.wallet as TEth.Address };
            await this.checkGas();
        } catch (error) {
            if (!this.abort.signal.aborted && revision === this.revision) {
                this.model.error = error.message || String(error);
            }
        } finally {
            this.model.reviewing = false;
        }
    }

    @mask.deco.slotPrivate()
    async checkGas() {
        const tx = this.model.tx;
        if (!tx || this.abort.signal.aborted) {
            return;
        }
        const revision = this.revision;
        Object.assign(this.model, { gasBusy: true, gas: null, gasPrice: null, gasError: '', priceError: '' });
        const [estimate, price] = await Promise.allSettled([
            this.gasClient.estimate(tx, { signal: this.abort.signal }),
            this.gasClient.getPrice(tx.chainId, { signal: this.abort.signal })
        ]);
        if (revision !== this.revision || this.abort.signal.aborted) {
            return;
        }
        this.model.gas = estimate.status === 'fulfilled' ? Number(estimate.value.gas) : null;
        this.model.gasError = estimate.status === 'rejected' ? estimate.reason?.message || String(estimate.reason) : '';
        this.model.gasPrice = price.status === 'fulfilled' ? BigInt(price.value.price) : null;
        this.model.priceError = price.status === 'rejected' ? price.reason?.message || String(price.reason) : '';
        this.model.gasBusy = false;
    }

    @mask.deco.slotPrivate()
    showProgress() {
        this.dialog.open();
    }

    @mask.deco.slotPrivate()
    async submit() {
        const tx = this.model.tx;
        if (!tx || this.model.appending || this.model.submitting || this.model.hash || this.model.gasBusy || this.model.gasError || this.model.gas == null) {
            return;
        }
        const revision = this.revision;
        this.model.submitting = true;
        this.model.submissionError = '';
        this.model.status = 'Checking wallet...';
        this.dialog.open();
        let writer: TxWriter;
        try {
            await this.checkWallet();
            this.requireWallet(tx);
            const { provider, account: address, info } = this.service.connected;
            this.model.status = 'Preparing transaction...';
            writer = await this.prepareWriter(tx, provider, address, info);
            await this.checkWallet();
            this.requireWallet(tx);
            if (revision !== this.revision || this.service.connected.provider !== provider
                || this.service.connected.account !== address || (await this.service.wallet.getProvider())?.provider !== provider) {
                throw new Error('Wallet or arguments changed. Review the transaction again.');
            }
            this.model.status = 'Confirm the transaction in your wallet.';
            writer.send({ retries: 0, timeout: false });
            writer.onSent.then(hash => {
                this.model.hash = hash || writer.tx?.hash || '';
                this.model.status = 'Transaction submitted. Waiting for confirmation...';
            }, () => {});
            this.complete(await writer.onCompleted);
        } catch (error) {
            const receipt = error.receipt ?? writer?.receipt;
            this.model.hash = receipt?.transactionHash ?? error.transactionHash ?? writer?.tx?.hash ?? this.model.hash;
            if (receipt) {
                this.complete(receipt);
            } else {
                this.model.status = this.model.hash ? 'Transaction submitted. Confirmation could not be completed.' : 'Transaction was not submitted.';
                this.model.submissionError = error.message || String(error);
            }
        } finally {
            this.model.submitting = false;
            if (!this.model.hash && revision !== this.revision) {
                this.invalidate();
            }
        }
    }

    private async prepareWriter(tx: WriterTransaction, provider, address: TEth.Address, info): Promise<TxWriter> {
        await this.service.wallet.useProvider(info.uuid ?? info.rdns);
        const client = await Web3ClientFactory.getAsync(this.chainId, { web3: provider });
        client.wallet = this.service.wallet;
        const account = { address };
        const builder = new TxDataBuilder(client, account, { ...tx });
        await Promise.all([builder.ensureGas(), builder.ensureNonce()]);
        return TxWriter.create(client, builder, account);
    }

    private complete(receipt: TEth.TxReceipt) {
        this.model.hash = receipt.transactionHash;
        this.model.receipt = receipt;
        const success = receipt.status != null && BigInt(receipt.status) === 1n;
        this.model.status = success ? 'Transaction confirmed.' : 'Transaction reverted.';
        this.model.submissionError = success ? '' : 'The transaction was mined but execution failed.';
    }

    dispose() {
        this.abort.abort();
        this.revision++;
        this.walletCheck++;
        this.service.off('connected', this.walletChanged);
        this.service.off('onProviders', this.walletChanged);
        this.service.wallet.factory.off('onChainChanged', this.walletChanged);
    }
}

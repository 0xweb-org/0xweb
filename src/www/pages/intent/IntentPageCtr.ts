import { IntentsClient } from '../../clients/IntentsClient';
import { WalletService } from '@core/www/services/WalletService';
import { FunctionFragment } from '@dequanto/abi/fragments';
import { $abiUtils } from '@dequanto/utils/$abiUtils';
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
        intent: null,
        chain: '',
        platform: '',
        value: '',
        calldata: '',
        signature: '',
        args: [],
        decodeError: '',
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
    private client = new IntentsClient();
    private service = di.resolve(WalletService);
    private abort = new AbortController();
    private checkId = 0;
    private submissionKey = '';
    private gasClient = new GasClient();
    private gasCheckId = 0;

    @mask.deco.refCompo('UiDialog')
    dialog: { open(): void };

    @mask.deco.slotPrivate()
    showProgress() {
        this.dialog.open();
    }

    @mask.deco.slotPrivate()
    async submit() {
        if (this.model.submitting || this.model.transactionHash || !this.model.intent || this.abort.signal.aborted) {
            return;
        }
        this.model.submitting = true;
        this.model.submissionError = '';
        this.model.syncError = '';
        this.model.submissionStatus = 'Checking wallet...';
        this.submissionKey = this.model.key;
        this.dialog.open();
        let writer: TxWriter;
        let hashSaved: Promise<void> = Promise.resolve();
        try {
            await this.checkWallet();
            this.requireMatchingWallet();
            const { provider, account: address, info } = this.service.connected;
            const intent = this.model.intent;
            await this.service.wallet.useProvider(info.uuid ?? info.rdns);
            const client = await Web3ClientFactory.getAsync(Number(BigInt(intent.tx.chainId)), { web3: provider });
            client.wallet = this.service.wallet;
            const account = { address };
            const builder = new TxDataBuilder(client, account, { ...intent.tx });
            this.model.submissionStatus = 'Preparing transaction...';
            await Promise.all([builder.ensureGas(), builder.ensureNonce()]);
            await this.checkWallet();
            this.requireMatchingWallet();
            if (this.service.connected.provider !== provider || this.service.connected.account !== address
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
            await this.client.submitIntentReceipt(this.submissionKey, {
                transactionHash: this.model.transactionHash as TEth.Hex,
                ...(this.model.receipt ? { receipt: this.model.receipt } : {})
            });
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
    retry() { void this.loadIntent(); }

    async loadIntent() {
        this.model.busy = true;
        this.model.error = '';
        try {
            const intent = await this.client.getIntent(this.model.key, { signal: this.abort.signal });
            if (!intent?.tx || intent.key !== this.model.key) throw new Error('Invalid intent response.');
            this.model.intent = intent;
            this.model.chain = intent.tx.chainId == null ? 'Not specified' : BigInt(intent.tx.chainId).toString();
            this.model.platform = this.model.chain;
            if (intent.tx.chainId != null) {
                try {
                    this.model.platform = $config.getWeb3Options(Number(BigInt(intent.tx.chainId))).platform;
                } catch {
                    // Keep the chain ID visible when the network is not configured.
                }
            }
            this.model.value = BigInt(intent.tx.value ?? 0).toString();
            this.model.calldata = intent.tx.data ?? intent.tx.input ?? '0x';
            this.model.raw = JSON.stringify(intent, null, 2);
            this.model.signature = '';
            this.model.args = [];
            this.model.decodeError = '';
            try {
                const fragment = (intent.abis ?? []).map(abi => FunctionFragment.from(abi))
                    .find(abi => abi.selector.toLowerCase() === this.model.calldata.slice(0, 10).toLowerCase());
                if (fragment) {
                    const { args } = $abiUtils.decode([...fragment.inputs], '0x' + this.model.calldata.slice(10));
                    this.model.signature = fragment.format('sighash');
                    this.model.args = fragment.inputs.map((input, i) => ({
                        name: input.name || 'Argument ' + (i + 1), type: input.format('sighash'),
                        value: typeof args[i] === 'object' ? JSON.stringify(args[i], (_k, v) => typeof v === 'bigint' ? v.toString() : v) : String(args[i])
                    }));
                } else if (this.model.calldata !== '0x') {
                    this.model.decodeError = 'No matching ABI available. Review the raw calldata below.';
                }
            } catch { this.model.decodeError = 'Unable to decode the call. Review the raw calldata below.'; }
            void this.checkWallet();
        } catch (error) {
            if (!this.abort.signal.aborted) this.model.error = error.message;
        } finally { this.model.busy = false; }
    }

    private checkWallet = async () => {
        const id = ++this.checkId;
        this.gasCheckId++;
        this.model.gasBusy = true;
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
            this.model.senderMatches = authorized && selected.toLowerCase() === this.model.intent.tx.from?.toLowerCase();
            this.model.chainMatches = this.model.intent.tx.chainId != null && BigInt(chainId) === BigInt(this.model.intent.tx.chainId);
            this.model.senderCheck = !authorized ? 'No authorized account selected' : selected.toLowerCase() === this.model.intent.tx.from?.toLowerCase() ? 'Matches expected sender' : 'Wrong account connected';
            this.model.chainCheck = this.model.intent.tx.chainId == null ? 'Intent network not specified' : BigInt(chainId) === BigInt(this.model.intent.tx.chainId) ? 'Correct network (' + BigInt(chainId) + ')' : 'Wrong network (' + BigInt(chainId) + ')';
        } catch {
            if (id !== this.checkId || this.abort.signal.aborted) {
                return;
            }
            this.model.senderCheck = 'Unable to verify wallet';
            this.model.chainCheck = 'Unable to verify network';
        }
        void this.checkGas();
    };

    @mask.deco.slotPrivate()
    async checkGas() {
        const id = ++this.gasCheckId;
        const intent = this.model.intent;
        if (!intent || this.abort.signal.aborted) {
            return;
        }
        Object.assign(this.model, {
            gasBusy: true, gasError: '', gasPriceError: '', ethPriceError: '',
            gasEstimate: null, gasPrice: null, ethPrice: null, gasUsd: null,
            gasFrom: this.model.wallet || intent.tx.from || ''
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
                to: intent.tx.to,
                data: this.model.calldata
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

import { TEth } from '@dequanto/models/TEth';
import { Fragment } from '@dequanto/abi/fragments';
import { TxReceiptData, ReceiptEntry } from './TxReceiptData';

export class TxReceiptCtr {
    @mask.deco.attr()
    tx: TEth.Tx;

    @mask.deco.attr()
    receipt: TEth.TxReceipt;

    model = {
        busy: false, error: '', status: 'Unknown', tone: 'info', chain: 1,
        hash: '', block: '', gas: '', gasPrice: null as bigint, fee: null as bigint,
        from: '', to: '', raw: '', calldata: null as ReceiptEntry,
        logs: [] as ReceiptEntry[], decoded: 0, search: '', tab: 'logs', copyHint: 'Copy JSON'
    };
    private abort = new AbortController();

    onRenderStart() {
        const receipt = this.receipt;
        const success = receipt.status != null && BigInt(receipt.status) === 1n;
        Object.assign(this.model, {
            chain: Number(this.tx.chainId), from: this.tx.from ?? '', to: this.tx.to ?? '',
            status: receipt.status == null ? 'Unknown' : success ? 'Success' : 'Reverted',
            tone: receipt.status == null ? 'info' : success ? 'success' : 'error',
            hash: receipt.transactionHash ?? '', block: receipt.blockNumber == null ? '' : BigInt(receipt.blockNumber).toString(),
            gas: receipt.gasUsed == null ? '' : BigInt(receipt.gasUsed).toString(),
            gasPrice: receipt.effectiveGasPrice == null ? null : BigInt(receipt.effectiveGasPrice),
            fee: receipt.gasUsed == null || receipt.effectiveGasPrice == null ? null : BigInt(receipt.gasUsed) * BigInt(receipt.effectiveGasPrice),
            raw: TxReceiptData.receiptJson(receipt)
        });
        void this.load();
    }

    async load() {
        this.model.busy = true;
        try {
            const result = await TxReceiptData.decodeReceipt(this.tx, this.receipt, undefined, this.abort.signal);
            if (!this.abort.signal.aborted) {
                Object.assign(this.model, result, { decoded: result.logs.filter(log => log.abi != null).length });
            }
        } catch (error) {
            if (!this.abort.signal.aborted) {
                this.model.error = error.message || String(error);
            }
        } finally {
            if (!this.abort.signal.aborted) {
                this.model.busy = false;
            }
        }
    }

    formatSignature(entry: ReceiptEntry) {
        return entry.abi ? Fragment.from(entry.abi).format('full') : entry.signature;
    }

    formatArgumentValue(value: unknown): string {
        return typeof value === 'object' ? TxReceiptData.receiptJson(value) : String(value);
    }

    rawLog(entry: ReceiptEntry) {
        return TxReceiptData.receiptJson(entry.log);
    }

    matches(log: ReceiptEntry, search: string) {
        return TxReceiptData.receiptJson(log).toLowerCase().includes(search.trim().toLowerCase());
    }

    @mask.deco.slotPrivate()
    showTab(_event: MouseEvent, tab: string) {
        this.model.tab = tab;
    }

    @mask.deco.slotPrivate()
    async copyReceipt() {
        try {
            await navigator.clipboard.writeText(this.model.raw);
            this.model.copyHint = 'Copied!';
        } catch {
            this.model.copyHint = 'Unable to copy';
        }
    }

    dispose() {
        this.abort.abort();
    }
}

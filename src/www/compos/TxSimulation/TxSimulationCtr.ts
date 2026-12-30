import { SimulationClient } from '../../clients/SimulationClient';
import type { TEth } from '@dequanto/models/TEth';

export class TxSimulationCtr {
    @mask.deco.attr({ default: null })
    tx: {
        chainId: string | number;
        from: string;
        to: string;
        data?: string;
        input?: string;
        value?: string | number | bigint
    } | null;

    @mask.deco.attr({ type: 'number', default: null })
    block?: number;

    model = {
        busy: false,
        status: 'Not simulated',
        error: '',
        result: { tx: null as TxSimulationCtr['tx'], receipt: null as TEth.TxReceipt },
        success: false,
        completed: false
    };
    private client = new SimulationClient();
    private abort = new AbortController();

    @mask.deco.slotPrivate()
    async simulate() {
        if (!this.tx || this.model.busy || this.abort.signal.aborted) {
            return;
        }
        Object.assign(this.model, { busy: true, completed: false, success: false, error: '', result: { tx: null, receipt: null }, status: 'Loading simulation data...' });
        try {
            const result = await this.client.simulate({
                chainId: this.tx.chainId, from: this.tx.from, to: this.tx.to,
                data: this.tx.data ?? this.tx.input ?? '0x', value: this.tx.value ?? '0', block: this.block
            }, { signal: this.abort.signal });
            if (this.abort.signal.aborted) {
                return;
            }
            this.model.success = result.success;
            this.model.status = result.success ? 'Simulation succeeded' : 'Simulation failed';
            this.model.error = result.error || (result.success ? '' : 'Transaction reverted');
            this.model.busy = false;
            this.model.result = { tx: this.tx, receipt: result.receipt ?? null };
            this.model.completed = true;
        } catch (error) {
            if (!this.abort.signal.aborted) {
                this.model.status = 'Simulation failed';
                this.model.error = error.message || String(error);
                this.model.completed = true;
            }
        } finally {
            if (!this.abort.signal.aborted) {
                this.model.busy = false;
            }
        }
    }

    dispose() {
        this.abort.abort();
    }
}

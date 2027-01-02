import type { ContractPageCtr } from '../ContractPageCtr';
import type { AppContract } from '../../../../apps/AppResolver';

export class ContractAppsPageCtr {
    model = { busy: true, contract: null as AppContract, error: '' };
    private request = new AbortController();

    onRenderStart(model, ctx) {
        void this.load(decodeURIComponent(ctx.params.addressOrName));
    }

    private async load(target: string) {
        const { signal } = this.request;
        try {
            const page = mask.Compo.closest(this, 'ContractPage') as unknown as ContractPageCtr;
            const contract = await page.loadContext(target, { signal });
            signal.throwIfAborted();
            this.model.contract = contract;
        } catch (error) {
            if (!signal.aborted) {
                this.model.error = error.message;
            }
        } finally {
            if (!signal.aborted) {
                this.model.busy = false;
            }
        }
    }

    dispose() {
        this.request.abort();
    }
}

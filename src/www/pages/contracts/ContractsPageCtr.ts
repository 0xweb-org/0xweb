import { ContractsClient } from '../../clients/ContractsClient';

export class ContractsPageCtr {
    model = { contracts: [], error: '', busy: true };

    onRenderStart() {
        void this.loadContracts();
    }

    async loadContracts() {
        this.model.busy = true;
        this.model.error = '';
        try {
            const contracts = await new ContractsClient().list();
            this.model.contracts = contracts.map(item => ({
                ...item,
                href: '/contract/' + encodeURIComponent(item.name || item.address) + '?chain=' + encodeURIComponent(item.platform)
            }));
        } catch (error) {
            this.model.error = error.message;
        } finally {
            this.model.busy = false;
        }
    }
}

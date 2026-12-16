export class ContractsPageCtr {
    model = { contracts: [], error: '', busy: true };

    onRenderStart() {
        void this.loadContracts();
    }

    async loadContracts() {
        this.model.busy = true;
        this.model.error = '';
        try {
            const response = await fetch('/api/c/list');
            if (!response.ok) throw new Error('Unable to load contracts. Please try again.');
            this.model.contracts = await response.json();
        } catch (error) {
            this.model.error = error.message;
        } finally {
            this.model.busy = false;
        }
    }
}

import { AppHistory } from './AppDataLoader';
import type { IContractApp } from '../../models/IContractApp';
import type { ContractCatalog } from '../services/ContractCatalog';
import type { AppContract } from './AppResolver';

export class ContractAppsCtr {
    @mask.deco.attr()
    contract: AppContract & { catalog: ContractCatalog };

    model = {
        contract: null as AppContract,
        history: null as AppHistory,
        busy: true,
        error: '',
        apps: [] as IContractApp[],
        selected: null as IContractApp
    };
    scope = { catalog: this.model };
    private request = new AbortController();

    onRenderStart() {
        this.model.contract = this.contract;
        void this.load();
    }

    private async load() {
        const { signal } = this.request;
        try {
            const { catalog } = this.contract;
            const [apps, selected] = await Promise.all([catalog.apps(), catalog.selectedApp()]);
            signal.throwIfAborted();
            this.model.history = new AppHistory(this.contract, apps);
            this.model.apps = apps;
            this.model.selected = selected ?? null;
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

    @mask.deco.slotPrivate()
    selectApp(_event, app: IContractApp) {
        this.model.selected = app;
    }

    @mask.deco.slot()
    viewDeactivation() {
        this.model.history?.reset();
    }

    dispose() {
        this.model.history?.reset();
        this.request.abort();
    }
}

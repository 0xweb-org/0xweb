import type { IContractApp } from '../../models/IContractApp';
import { HttpClient } from '../clients/HttpClient';
import { ActionResolver } from '../services/ActionResolver';
import { AppResolver, type AppContract } from './AppResolver';

export class ContractAppsCtr {
    @mask.deco.attr()
    contract: AppContract;

    model = {
        contract: null as AppContract,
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
            const catalog = await new HttpClient().get<IContractApp[]>('/apps', { signal });
            signal.throwIfAborted();
            const { abi } = this.contract;
            const ids = new Set(AppResolver.resolve(abi, catalog));
            this.model.apps = catalog.filter(app => ids.has(app.id)).map(app => ({
                ...app,
                actions: app.actions.filter(action => ActionResolver.matches(action, abi))
            }));
            this.model.selected = this.model.apps[0] ?? null;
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

    dispose() {
        this.request.abort();
    }
}

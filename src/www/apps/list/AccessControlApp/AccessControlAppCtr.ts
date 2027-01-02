import type { IContractApp, AppListView } from '../../../../models/IContractApp';
import type { IAction } from '../../../../models/IAction';
import type { AppContract } from '../../AppResolver';
import { AppDataLoader, AppHistory } from '../../AppDataLoader';
import { AppContext } from '../../AppContext';

import { AccessControlData } from './AccessControlData';

export class AccessControlAppCtr {
    @mask.deco.attr()
    contract: AppContract;

    @mask.deco.attr()
    definition: IContractApp;

    @mask.deco.attr()
    history: AppHistory;

    model = {
        historyAvailable: false,
        loading: false,
        loadError: '',
        progress: '',
        percent: 0,
        app: null as IContractApp,
        contract: null as AppContract,
        action: null as IAction,
        result: null as {
            snapshot: string;
            rolesTitle: string;
            changesTitle: string;
            roles: ReturnType<typeof AccessControlData.roles>;
            changes: ReturnType<typeof AccessControlData.changes>;
        }
    };
    scope = { page: this.model };
    private active = true;
    private request: AbortController;
    private roles: AppListView;
    private changes: AppListView;

    onRenderStart() {
        this.model.contract = this.contract;
        this.model.app = this.definition;
        this.model.historyAvailable = this.contract.abi.some(item => item.type === 'event');
        const lists = this.definition.views.filter((view): view is AppListView => view.kind === 'list');
        this.roles = lists.find(view => view.source.endsWith('.roles'));
        this.changes = lists.find(view => view.source.endsWith('.changes'));
        this.start();
    }

    @mask.deco.slotPrivate()
    selectAction(_event, action?: IAction) {
        this.model.action = action ?? null;
    }

    @mask.deco.slotPrivate()
    refresh() {
        this.history.reset();
        this.start();
    }

    private start() {
        this.request?.abort();
        if (this.active && this.model.historyAvailable) {
            void this.loadViews();
        }
    }

    private async loadViews() {
        this.request = new AbortController();
        const { signal } = this.request;
        const m = this.model;
        m.loading = true;
        m.result = null;
        m.loadError = '';
        try {
            const data = await AppDataLoader.load(this.definition, this.contract, {}, this.history, signal, (percent, message) => {
                m.percent = percent;
                m.progress = message;
            });
            signal.throwIfAborted();
            const { explorer, labels } = AppContext.resolve(this.contract.chain);
            m.result = {
                snapshot: data.snapshot,
                rolesTitle: this.roles.title,
                changesTitle: this.changes.title,
                roles: AccessControlData.roles(data.lists.get(this.roles.source), labels),
                changes: AccessControlData.changes(data.lists.get(this.changes.source), explorer)
            };
        } catch (error) {
            if (!signal.aborted) {
                m.loadError = error.message;
            }
        } finally {
            if (!signal.aborted) {
                m.loading = false;
            }
        }
    }

    @mask.deco.slot()
    viewDeactivation() {
        this.active = false;
        this.request?.abort();
        this.model.loading = false;
    }

    @mask.deco.slot()
    viewActivation() {
        if (!this.active && location.pathname.endsWith('/apps')) {
            this.active = true;
            if (this.model.result) {
                this.request = new AbortController();
            } else if (this.model.app) {
                this.start();
            }
        }
    }

    dispose() {
        this.request?.abort();
    }
}

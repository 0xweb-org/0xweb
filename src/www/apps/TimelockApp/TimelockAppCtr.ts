import type { IContractApp, AppListView } from '../../../models/IContractApp';
import type { IAction } from '../../../models/IAction';
import type { AppContract } from '../AppResolver';
import { AppDataLoader } from '../AppDataLoader';
import { $config } from '@dequanto/utils/$config';
import { AccountsService } from '../../services/AccountsService';
import { TimelockData } from './TimelockData';
import { TimelockExecution } from './TimelockExecution';

export class TimelockAppCtr {
    @mask.deco.attr()
    contract: AppContract;

    @mask.deco.attr()
    definition: IContractApp;

    model = {
        historyAvailable: false,
        loading: false,
        loadError: '',
        progress: '',
        percent: 0,
        metrics: [] as {
            title: string;
            value: string;
        }[],
        app: null as IContractApp,
        contract: null as AppContract,
        action: null as IAction & { defaults?: Record<string, string> },
        result: null as {
            snapshot: string;
            filter: string;
            filters: { label: string, count: number }[];
            operationsTitle: string;
            rolesTitle: string;
            operations: ReturnType<typeof TimelockData.operations>;
            roles: ReturnType<typeof TimelockData.roles>;
        }
    };
    scope = { page: this.model };
    private labels = new Map<string, string>();
    private preparation = 0;
    private active = true;
    private request: AbortController;
    private operations: AppListView;
    private roles: AppListView;

    onRenderStart() {
        this.model.contract = this.contract;
        this.model.app = this.definition;
        this.model.historyAvailable = this.contract.abi.some(item => item.type === 'event');
        const lists = this.definition.views.filter((view): view is AppListView => view.kind === 'list');
        this.operations = lists.find(view => view.source.endsWith('.operations'));
        this.roles = lists.find(view => view.source.endsWith('.roles'));
        this.refresh();
    }

    @mask.deco.slotPrivate()
    selectAction(_event, action?: IAction) {
        this.preparation++;
        this.model.action = action ?? null;
    }

    @mask.deco.slotPrivate()
    prepareRowAction(_event, row: { id: string }) {
        this.preparation++;
        const { app } = this.model;
        const binding = this.operations.rowAction;
        const action = app.actions.find(item => item.id === binding.id);
        const defaults = Object.fromEntries(Object.entries(binding.inputs).map(([ref, value]) => [
            ref, value === '$row.id' ? row.id : value
        ]));
        this.model.action = {
            ...action,
            defaults
        };
        this.root.querySelector('.app-actions').scrollIntoView({ block: 'center' });
    }

    @mask.deco.slotPrivate()
    async prepareExecution(_event, row: ReturnType<typeof TimelockData.operations>[number]) {
        if (row.label !== 'Ready' || row.preparing) {
            return;
        }
        const attempt = ++this.preparation;
        row.preparing = true;
        row.executionError = '';
        try {
            const action = await TimelockExecution.prepare(this.contract, row);
            if (attempt === this.preparation) {
                this.model.action = action;
                this.root.querySelector('.app-actions').scrollIntoView({ block: 'center' });
            }
        } catch (error) {
            if (attempt === this.preparation) {
                row.executionError = error.message;
            }
        } finally {
            row.preparing = false;
        }
    }

    @mask.deco.slotPrivate()
    filterOperations(_event, label: string) {
        this.model.result.filter = label;
    }

    @mask.deco.slotPrivate()
    async inspect(_event, row: ReturnType<typeof TimelockData.operations>[number]) {
        if (_event.target.closest('button') || row.review || row.decoding) {
            return;
        }
        const { signal } = this.request;
        row.decoding = true;
        try {
            const calls = await TimelockData.review(row.calls, this.contract.chainId, this.labels, signal);
            if (!signal.aborted) {
                row.review = calls;
            }
        } catch (error) {
            if (!signal.aborted) {
                row.executionError = error.message;
            }
        } finally {
            row.decoding = false;
        }
    }

    @mask.deco.refElement('.timelock-app')
    private root: HTMLElement;

    @mask.deco.slotPrivate()
    refresh() {
        this.preparation++;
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
        m.metrics = [];
        m.loadError = '';
        try {
            const data = await AppDataLoader.load(this.definition, this.contract, {
                'timelock.operations': TimelockData.operation
            }, signal, (percent, message) => {
                m.percent = percent;
                m.progress = message;
            });
            signal.throwIfAborted();
            const binding = this.operations.rowAction;
            const cancel = this.definition.actions.some(action => action.id === binding?.id);
            const network = $config.get(`blockchainExplorer.${this.contract.chain}`);
            const url = network?.www ?? network?.url;
            const explorer = typeof url === 'string' && /^https?:\/\//.test(url) ? url.replace(/\/+$/, '') : '';
            this.labels.clear();
            try {
                for (const account of new AccountsService().list()) {
                    if (account.platform === this.contract.chain || (!account.platform && !this.labels.has(account.address.toLowerCase()))) {
                        this.labels.set(account.address.toLowerCase(), account.name);
                    }
                }
            } catch {
                // Local address book labels are optional.
            }
            const operations = TimelockData.operations(data.lists.get(this.operations.source), data.timestamp, cancel ? binding.label : null, explorer);
            const filters = ['All', 'Ready', 'Waiting', 'Blocked', 'Executed', 'Cancelled'].map(label => ({
                label,
                count: label === 'All' ? operations.length : operations.filter(row => row.label === label).length
            })).filter(item => item.count > 0);
            m.result = {
                filters,
                filter: 'All',
                snapshot: data.snapshot,
                operationsTitle: this.operations.title,
                rolesTitle: this.roles.title,
                operations,
                roles: TimelockData.roles(data.lists.get(this.roles.source), this.labels)
            };
            m.metrics = data.metrics;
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
        this.preparation++;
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
                this.refresh();
            }
        }
    }

    dispose() {
        this.preparation++;
        this.request?.abort();
    }
}

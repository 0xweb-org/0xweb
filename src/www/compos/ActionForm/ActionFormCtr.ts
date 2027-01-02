import type { IIntentCall } from '../../../models/IIntentCall';
import { AccountsService, BrowserAccount } from '../../services/AccountsService';
import { IntentsService } from '../../services/IntentsService';
import { IntentBatchPicker } from '../../services/IntentBatchPicker';
import { ActionResolver, ActionField, PreviewCall, PreviewRow } from '../../services/ActionResolver';
import { Web3ClientFactory } from '@dequanto/clients/Web3ClientFactory';
import type { IAction } from '../../../models/IAction';

export class ActionFormCtr {
    @mask.deco.attr()
    definition: IAction;

    @mask.deco.attr({ default: null })
    defaults?: Record<string, string>;

    @mask.deco.attr()
    address: string;

    @mask.deco.attr()
    chain: string;

    @mask.deco.attr({ name: 'chain-id', type: 'number' })
    chainId: number;

    @mask.deco.refElement('.writer-batches')
    batches: HTMLElement;

    private intents = new IntentsService();
    model = {
        choices: [] as { key: string, preview: string }[],
        listing: false, appending: false, batchMessage: '', batchUrl: '',
        needsSender: false, sender: null as BrowserAccount, platform: '',
        title: '', description: '', loading: true, quoting: false, error: '', ready: false,
        hasPreview: false, rows: [] as PreviewRow[],
        fields: [] as ActionField[], calls: [] as PreviewCall[]
    };
    private abort = new AbortController();
    private revision = 0;
    private timer: ReturnType<typeof setTimeout>;
    private preview: (sender?: string) => Promise<{ calls: PreviewCall[], rows: PreviewRow[] }>;

    onRenderStart() {
        this.model.hasPreview = !!this.definition.preview?.length;
        this.model.title = this.definition.name;
        this.model.description = this.definition.description;
        void this.initialize();
    }

    private async initialize() {
        const { signal } = this.abort;
        try {
            const client = await Web3ClientFactory.getAsync(this.chainId);
            const prepared = await ActionResolver.prepare(this.definition, this.address, this.chainId,
                async (address, abi, params) => {
                    signal.throwIfAborted();
                    return client.readContract({ address, abi, method: abi.name, params });
                });
            if (signal.aborted) {
                return;
            }
            this.model.platform = this.chain;
            this.model.needsSender = prepared.needsSender;
            this.preview = prepared.preview;
            for (const field of prepared.fields) {
                if (this.defaults && Object.hasOwn(this.defaults, field.ref)) {
                    field.value = this.defaults[field.ref];
                }
            }
            if (prepared.fields.length) {
                this.model.fields = prepared.fields;
            }
            await this.refresh(++this.revision);
        } catch (error) {
            if (!signal.aborted) {
                this.model.error = error.message;
            }
        } finally {
            this.model.loading = false;
        }
    }

    @mask.deco.slotPrivate()
    changed() {
        this.model.batchUrl = '';
        const id = ++this.revision;
        clearTimeout(this.timer);
        Object.assign(this.model, { ready: false, quoting: true, error: '', calls: [], rows: [] });
        this.timer = setTimeout(() => this.refresh(id), 250);
    }

    private async refresh(id: number) {
        try {
            const sender = this.model.sender;
            if (sender && (!AccountsService.validAddress(sender.address) || !['eoa', 'safe', 'timelock'].includes(sender.type))) {
                throw new Error('Choose an EOA, Safe or Timelock as the sender.');
            }
            const { calls, rows } = await this.preview(sender?.address);
            if (id === this.revision) {
                this.model.rows = rows;
                this.model.calls = calls;
                this.model.ready = (!this.model.needsSender || !!sender) && calls.length > 0 && calls.every(call => !!call.data);
            }
        } catch (error) {
            if (id === this.revision) {
                this.model.error = error.message;
            }
        } finally {
            if (id === this.revision) {
                this.model.quoting = false;
            }
        }
    }

    @mask.deco.slotPrivate()
    async showBatches(event: MouseEvent) {
        if (this.model.ready && !this.model.appending) {
            await IntentBatchPicker.open(event, this.batches, this.model, this.intents, this.chainId, this.abort.signal, this.model.sender);
        }
    }

    @mask.deco.slotPrivate()
    async appendCall(_event, key?: string) {
        const m = this.model;
        if (!m.ready || m.appending) {
            return;
        }
        this.batches.hidePopover();
        m.appending = true;
        m.error = '';
        const revision = this.revision;
        try {
            const sender: IIntentCall['sender'] = m.sender && {
                address: m.sender.address, type: m.sender.type as IIntentCall['sender']['type']
            };
            const calls = m.calls.map(({ number, name, parameters, ...call }) => ({ ...call, sender }));
            const group = key ? await this.intents.appendCall(key, calls) : this.intents.createGroup(calls);
            if (revision === this.revision) {
                m.batchUrl = IntentsService.href(group.key);
            }
        } catch (error) {
            m.error = error.message;
        } finally {
            m.appending = false;
        }
    }

    dispose() {
        this.revision++;
        clearTimeout(this.timer);
        this.abort.abort();
    }
}

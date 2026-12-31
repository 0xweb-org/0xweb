import memd from 'memd';
import type { IIntentResult, ITxIntent, TIntent, TIntentAccount } from '@dequanto/txs/agents/IntentsAgent';
import type { IIntentCall } from '../../models/IIntentCall';
import { ArgumentEdit, IntentData, IntentSettings, IntentSubmission, StoredIntent } from '../../models/IntentData';
import { WebConfigService } from './WebConfigService';
import { IntentsClient } from '../clients/IntentsClient';
import { $promise } from '@dequanto/utils/$promise';
import alot from 'alot';

export type BrowserIntent = StoredIntent & { source: IntentSource };
export type IntentSource = 'local' | 'server';
type StoredIntents = { pending: StoredIntent[], results: IIntentResult[] };
type Update = Omit<IntentSubmission, 'key'>;

export class IntentsService {
    private server = new IntentsClient();
    private readonly local = new LocalIntents();

    static href(key: string) {
        return '/intent/' + encodeURIComponent(key);
    }

    invalidate() {
        memd.fn.clearMemoized(this.loadFromServer);
    }

    async getIntent(key: string, options: { signal?: AbortSignal, refresh?: boolean } = {}) {
        if (options.refresh) {
            this.invalidate();
        }
        const { entries, warning } = await this.list(options);
        const intent = entries.find(x => x.key === key);
        if (!intent) {
            throw new Error(warning || 'Intent not found: ' + key);
        }
        return intent;
    }

    create(call: IIntentCall, from?: TIntentAccount['address']) {
        return { ...this.local.create(call, from), source: 'local' as const };
    }

    createGroup(calls: IIntentCall[]) {
        return this.local.createGroup(calls);
    }

    removeIntent({ source, key }: BrowserIntent) {
        return this.write(source, store => store.removeIntent(key));
    }

    async save(model: BrowserIntent, previous?: IntentSettings) {
        const { source, ...intent } = model;
        const saved = await this.write(source, store => store.save(intent, previous));
        return { ...saved, source };
    }

    async appendCall(key: string, call: IIntentCall | IIntentCall[]) {
        const { source } = await this.getIntent(key);
        return this.write(source, store => store.appendCall(key, call));
    }

    async groupIntents(intents: BrowserIntent[]) {
        const source = intents[0]?.source;
        if (intents.some(item => item.source !== source)) {
            throw new Error('Group browser and server intents separately.');
        }
        return this.write(source, store => store.groupIntents(intents.map(item => item.key)));
    }

    async updateArguments({ source, key }: BrowserIntent, edit: ArgumentEdit) {
        const saved = await this.write(source, store => store.updateArguments(key, edit));
        return { ...saved, source };
    }

    async updateGroup({ source, key }: BrowserIntent, keys: string[]) {
        const saved = await this.write(source, store => store.updateGroup(key, keys));
        return { ...saved, source };
    }

    submitIntent({ source, key }: BrowserIntent, update: Update) {
        // A receipt still belongs to the original store after broadcast removes the pending intent.
        return this.write(source, store => store.submitIntent(key, update));
    }

    private async write<T>(source: IntentSource, action: (store: LocalIntents | IntentsClient) => Promise<T>) {
        if (source === 'local') {
            return action(this.local);
        }
        if (source !== 'server') {
            throw new Error('Unknown intent source.');
        }
        const result = await action(this.server);
        this.invalidate();
        return result;
    }

    async list(options: { signal?: AbortSignal } = {}) {
        const [ localResp, serverResp ] = await Promise.all([
            this.loadFromLocalStore(),
            this.loadFromServer(),
        ]);

        options.signal?.throwIfAborted();

        const entries = alot([
            ...localResp.list,
            ...serverResp.list
        ])
        .distinctBy(x => x.key)
        .toArray();

        const warning = [ localResp.error?.message, serverResp.error?.message ]
            .filter(Boolean)
            .join('\n');
        return {
            entries, warning
        };
    }

    @memd.deco.memoize({ clearOn: result => result.error != null })
    private async loadFromServer () {
        if (WebConfigService.isPublic) {
            return { error: null, list: [] };
        }
        const { error, result: data } = await $promise.caught(this.server.getIntents());
        const list = data?.map(x => ({ ...x, source: 'server' as const })) ?? [];
        return {
            error, list
        };
    }

    private async loadFromLocalStore () {
        try {
            const data = this.local.getIntents();
            const list = data.map(x => ({ ...x, source: 'local' as const }));
            return { error: null, list };
        } catch (error) {
            return { error: error as Error, list: [] };
        }
    }
}

class LocalIntents {
    private readonly key = '0xweb/intents';

    private read(): StoredIntents {
        const json = localStorage.getItem(this.key);
        const data = json ? JSON.parse(json) : { pending: [], results: [] };
        if (!Array.isArray(data?.pending) || !Array.isArray(data?.results)) {
            throw new Error('Invalid browser intent data.');
        }
        return data;
    }

    private persist(data: StoredIntents) {
        localStorage.setItem(this.key, JSON.stringify(data, (_, value) => typeof value === 'bigint' ? String(value) : value));
    }

    getIntents() {
        return this.read().pending;
    }

    async removeIntent(key: string) {
        const data = this.read();
        data.pending = data.pending.filter(item => item.key !== key);
        this.persist(data);
        return { key };
    }

    async save(intent: StoredIntent, previous?: IntentSettings) {
        const data = this.read();
        const index = data.pending.findIndex(item => item.key === intent.key);
        const updated = IntentData.save(data.pending[index], intent, previous);
        data.pending[index] = updated;
        this.persist(data);
        return updated;
    }

    create(call: IIntentCall, from?: TIntentAccount['address']) {
        const data = this.read();
        const intent: ITxIntent = {
            key: crypto.randomUUID(), type: 'tx', parentIntent: null,
            account: from ? { type: 'eoa', address: from } : undefined,
            tx: { from, to: call.to, chainId: call.chainId, data: call.data, value: call.value },
            abis: [call.abi]
        };
        data.pending.push(intent);
        this.persist(data);
        return intent;
    }

    createGroup(calls: IIntentCall[]) {
        const data = this.read();
        const group = IntentData.createGroup(calls, () => crypto.randomUUID());
        data.pending.push(group);
        this.persist(data);
        return group;
    }

    async appendCall(key: string, call: IIntentCall | IIntentCall[]) {
        const data = this.read();
        const group = IntentData.append(data.pending, key, call, () => crypto.randomUUID(), true);
        data.pending = data.pending.map(x => x.key === key ? group : x);
        this.persist(data);
        return group;
    }

    async groupIntents(keys: string[]) {
        const data = this.read();
        if (keys.length < 2 || new Set(keys).size !== keys.length) {
            throw new Error('Select at least two distinct intents.');
        }
        const key = crypto.randomUUID();
        const intents = keys.map(id => {
            const item = data.pending.find(x => x.key === id);
            if (item?.type !== 'tx' || item.parentIntent || item.submission || item.tx.chainId == null) {
                throw new Error('Select pending single transactions.');
            }
            return { ...item, parentIntent: key };
        });
        const { account, tx } = intents[0];
        if (intents.some(item => Number(item.tx.chainId) !== Number(tx.chainId)
            || item.tx.from?.toLowerCase() !== tx.from?.toLowerCase() || item.account?.type !== account?.type)) {
            throw new Error('Grouped intents require the same chain and sender.');
        }
        const draft = intents[0].draft;
        if (intents.some(item => JSON.stringify(item.draft) !== JSON.stringify(draft))) {
            throw new Error('Use the same sender and settings before grouping browser intents.');
        }
        const group: StoredIntent = { key, type: 'group', account, intents, draft };
        if (IntentData.senderLocked(group)) {
            group.senderLocked = true;
        }
        data.pending = [...data.pending.filter(item => !keys.includes(item.key)), group];
        this.persist(data);
        return group;
    }

    async updateArguments(key: string, edit: ArgumentEdit) {
        const data = this.read();
        const updated = IntentData.updateArguments(data.pending.find(item => item.key === key), edit);
        data.pending = data.pending.map(item => item.key === key ? updated : item);
        this.persist(data);
        return updated;
    }

    async updateGroup(key: string, keys: string[]) {
        const data = this.read();
        const { entries, updated } = IntentData.reorder(data.pending, key, keys);
        data.pending = entries;
        this.persist(data);
        return updated;
    }

    async submitIntent(key: string, update: Update) {
        const data = this.read();
        const intent = data.pending.find(x => x.key === key);
        if (update.childKey != null) {
            const { records, updated, done } = IntentData.submitChild(intent, { ...update, key }, data.results);
            data.results = data.results.filter(x => !records.some(item => item.key === x.key)).concat(records);
            if (updated) {
                data.pending = done ? data.pending.filter(x => x.key !== key)
                    : data.pending.map(x => x.key === key ? updated : x);
            }
            this.persist(data);
            return { key, group: updated };
        }
        const prior = data.results.find(x => x.key === key);
        const result = IntentData.submit(intent, { ...update, key }, prior);
        if (!result) {
            return { key };
        }
        if (result.submission && result.submission.status !== 'executed') {
            intent.submission = result.submission;
        } else {
            data.pending = data.pending.filter(x => x.key !== key);
            const keys = intent?.type === 'group' ? [key, ...intent.intents.map(x => x.key)] : [key];
            data.results = data.results.filter(x => !keys.includes(x.key));
            for (const id of keys) {
                data.results.push({ ...prior, ...result, key: id });
            }
        }
        this.persist(data);
        return { key };
    }
}

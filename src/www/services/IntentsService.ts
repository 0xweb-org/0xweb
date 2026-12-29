import type { IIntentResult, ITxIntent, TIntent, TIntentAccount } from '@dequanto/txs/agents/IntentsAgent';
import type { IIntentCall } from '../../models/IIntentCall';
import { ArgumentEdit, IntentData, IntentSubmission } from '../../models/IntentData';
import { IntentsClient } from '../clients/IntentsClient';
import type { BrowserAccount } from './AccountsService';

type Draft = { sender?: BrowserAccount, delay: string, salt: string, predecessor: string };
export type BrowserIntent = TIntent & { draft?: Draft };
export type IntentSource = 'local' | 'server';
type StoredIntents = { pending: BrowserIntent[], results: IIntentResult[] };
type Update = Omit<IntentSubmission, 'key'>;

export class IntentsService {
    private server = new IntentsClient();
    readonly local = new LocalIntents();

    static href(source: IntentSource, key: string) {
        return (source === 'local' ? '/intent/local/' : '/intent/') + encodeURIComponent(key);
    }

    store(source: IntentSource) {
        if (source === 'server') {
            return this.server;
        }
        if (source === 'local') {
            return this.local;
        }
        throw new Error('Unknown intent source.');
    }

    async list(options: { signal?: AbortSignal } = {}) {
        const entries: { source: IntentSource, intent: BrowserIntent }[] = [];
        const warnings: string[] = [];
        for (const source of ['local', 'server'] as const) {
            try {
                const intents = source === 'local' ? this.local.getIntents() : await this.server.getIntents(options);
                for (const intent of intents) {
                    entries.push({ source, intent });
                }
            } catch (error) {
                if (options.signal?.aborted) {
                    throw error;
                }
                warnings.push(error.message);
            }
        }
        if (!entries.length && warnings.length) {
            throw new Error(warnings.join(' '));
        }
        return { entries, warning: warnings.join(' ') };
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

    private save(data: StoredIntents) {
        localStorage.setItem(this.key, JSON.stringify(data, (_, value) => typeof value === 'bigint' ? String(value) : value));
    }

    getIntents() {
        return this.read().pending;
    }

    async getIntent(key: string) {
        const intent = this.getIntents().find(x => x.key === key);
        if (!intent) {
            throw new Error('Intent not found in this browser.');
        }
        return intent;
    }

    saveDraft(key: string, original: string, draft?: Draft) {
        const data = this.read();
        const item = data.pending.find(x => x.key === key);
        if (!item || item.submission || JSON.stringify(item, null, 2) !== original) {
            throw new Error('Intent changed. Refresh before editing.');
        }
        item.draft = draft;
        this.save(data);
        return item;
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
        this.save(data);
        return intent;
    }

    async appendCall(key: string, call: IIntentCall) {
        const data = this.read();
        const root = data.pending.find(x => x.key === key);
        const draft = root?.draft;
        if (root) {
            delete root.draft;
        }
        const group = { ...IntentData.append(data.pending, key, call, () => crypto.randomUUID(), true), draft };
        data.pending = data.pending.map(x => x.key === key ? group : x);
        this.save(data);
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
        const group: BrowserIntent = { key, type: 'group', account, intents, draft };
        data.pending = [...data.pending.filter(item => !keys.includes(item.key)), group];
        this.save(data);
        return group;
    }

    async updateArguments(key: string, edit: ArgumentEdit) {
        const data = this.read();
        const updated = IntentData.updateArguments(data.pending.find(item => item.key === key), edit);
        data.pending = data.pending.map(item => item.key === key ? updated : item);
        this.save(data);
        return updated;
    }

    async updateGroup(key: string, keys: string[]) {
        const data = this.read();
        const { entries, updated } = IntentData.reorder(data.pending, key, keys);
        data.pending = entries;
        this.save(data);
        return updated;
    }

    async submitIntent(key: string, update: Update) {
        const data = this.read();
        const intent = data.pending.find(x => x.key === key);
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
        this.save(data);
        return { key };
    }

    submitIntentReceipt(key: string, update: Update) {
        return this.submitIntent(key, update);
    }
}

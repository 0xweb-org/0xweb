import { IntentsAgent } from '@dequanto/txs/agents/IntentsAgent';
import { TxWriterAccountAgents } from '@dequanto/txs/agents/TxWriterAccountAgents';
import { $require } from '@dequanto/utils/$require';

type TIntent = Parameters<IntentsAgent['finalizeIntent']>[0];

export class IntentsService {

    private agent = TxWriterAccountAgents.get({ type: 'intent' }) as IntentsAgent;


    async getIntents (): Promise<TIntent[]> {
        const store = this.agent.storeIntents;
        store.cleanCache();
        return store.getAll();
    }

    async getIntent(key: string): Promise<TIntent> {
        $require.notEmpty(key, 'IntentKeyUndefined');
        const store = this.agent.storeIntents;
        store.cleanCache();
        return $require.notNull(await store.getSingle(key), `Intent not found: ${key}`);
    }

    async removeIntent(key: string) {
        $require.notEmpty(key, 'IntentKeyUndefined');
        await this.agent.remove(key);
    }

    async finalizeIntent (intent: TIntent) {
        $require.notEmpty(intent.key, `IntentKeyUndefined`);
        await this.agent.finalizeIntent(intent);
    }

    async submitIntent(intent: TIntent) {
        return this.finalizeIntent(intent);
    }
}

import { TEth } from '@dequanto/models/TEth';
import type { IntentsAgent } from '@dequanto/txs/agents/IntentsAgent';
import { TxWriterAccountAgents } from '@dequanto/txs/agents/TxWriterAccountAgents';

type TReceipt = {
    key: string
    receipt: TEth.TxReceipt
    date?: Date
}

export class ReceiptsService {

    private agent = TxWriterAccountAgents.get({ type: 'intent' }) as IntentsAgent;

    async fetch () {
        const store = this.agent.storeReceipts;
        store.cleanCache();
        return store.getAll();
    }
}

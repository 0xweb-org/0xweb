import { ServerService } from '@core/services/ServerService';
import { TxWriterAccountAgents } from '@dequanto/txs/agents/TxWriterAccountAgents';
import { IntentsAgent } from '@dequanto/txs/agents/IntentsAgent';
import type { App } from '../app/App';
import { $logger } from '@dequanto/utils/$logger';
import { $os } from '@core/utils/$os';

export class WebIntentHandler  {

    constructor (private app: App) {

    }

    private static unsubscribe: (() => void) | undefined;

    listen() {
        WebIntentHandler.unsubscribe?.();
        const agent = TxWriterAccountAgents.get({ type: 'intent' }) as IntentsAgent;
        const serverService = new ServerService(this.app);
        WebIntentHandler.unsubscribe = agent.onIntentCreated(async intent => {
            const { port } = await serverService.ensure({});
            const url = `http://127.0.0.1:${port}/intent/${encodeURIComponent(intent.key)}`;
            $logger.log(`Visit ${url} to review and sign the transaction`);
            await $os.open(url);
        });
    }

}

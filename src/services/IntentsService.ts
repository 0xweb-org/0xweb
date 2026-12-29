import { $crypto } from '@dequanto/utils/$crypto';
import type { IIntentCall } from '../models/IIntentCall';
import type { IGroupIntent } from '@dequanto/txs/agents/IntentsAgent';
import { ArgumentEdit, IntentData, IntentSubmission } from '../models/IntentData';
import { IntentsAgent, IIntentResult, TIntent } from '@dequanto/txs/agents/IntentsAgent';
import { TxWriterAccountAgents } from '@dequanto/txs/agents/TxWriterAccountAgents';
import { $require } from '@dequanto/utils/$require';

export type { IntentSubmission } from '../models/IntentData';

export class IntentsService {
    private agent = TxWriterAccountAgents.get({ type: 'intent' }) as IntentsAgent;

    async getIntents(): Promise<TIntent[]> {
        return this.agent.getIntents();
    }

    async getIntent(key: string): Promise<TIntent> {
        $require.notEmpty(key, 'IntentKeyUndefined');
        const intent = (await this.getIntents()).find(x => x.key === key);
        return $require.notNull(intent, `Intent not found: ${key}`);
    }

    groupIntents(keys: string[]) {
        return this.agent.group(keys);
    }

    async appendCall(key: string, call: IIntentCall): Promise<IGroupIntent> {
        const ids = [await $crypto.randomUUID(), await $crypto.randomUUID()];
        const pending = await this.getIntents();
        const group = IntentData.append(pending, key, call, () => ids.pop());
        // upsert merges fields, which would leave the original tx on a promoted group.
        await this.agent.storeIntents.saveAll(pending.map(item => item.key === key ? group : item));
        return group;
    }

    async updateArguments(key: string, edit: ArgumentEdit) {
        const pending = await this.getIntents();
        const updated = IntentData.updateArguments(pending.find(item => item.key === key), edit);
        await this.agent.storeIntents.saveAll(pending.map(item => item.key === key ? updated : item));
        return updated;
    }

    async updateGroup(key: string, keys: string[]) {
        const pending = await this.getIntents();
        const { entries, updated } = IntentData.reorder(pending, key, keys);
        await this.agent.storeIntents.saveAll(entries);
        return updated;
    }

    async removeIntent(key: string) {
        await this.getIntent(key);
        await this.agent.remove(key);
    }

    async finalizeIntent(result: IIntentResult) {
        return this.submitIntent(result);
    }

    async submitIntent({ key, submission, transactionHash, receipt, directSender }: IntentSubmission) {
        $require.notEmpty(key, 'IntentKeyUndefined');
        const intent = (await this.getIntents()).find(x => x.key === key);
        let prior: IIntentResult;
        if (!intent) {
            this.agent.storeReceipts.cleanCache();
            prior = (await this.agent.storeReceipts.getAll()).find(x => x.key === key);
        }
        const result = IntentData.submit(intent, { key, submission, transactionHash, receipt, directSender }, prior);
        if (!result) {
            return;
        }
        if (result.submission && result.submission.status !== 'executed') {
            await this.agent.storeIntents.upsert({ key, submission: result.submission });
            return;
        }
        await this.agent.finalizeIntent(result);
    }
}

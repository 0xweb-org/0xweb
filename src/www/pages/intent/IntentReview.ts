import type { ITxIntent, TIntentAccount } from '@dequanto/txs/agents/IntentsAgent';
import { TxCallData } from '../../compos/TxCall/TxCallData';

export namespace IntentReview {
    export function decode(item: ITxIntent & { transactionHash?: string }, index: number) {
        const call = TxCallData.decode(item.tx, item.abis, index);
        return {
            ...call,
            tx: { ...item.tx, data: call.data },
            key: item.key,
            transactionHash: item.transactionHash
        };
    }

    export function accounts(account: TIntentAccount) {
        const result: TIntentAccount[] = [];
        for (let node = account; node; node = node.operator) {
            result.push({ type: node.type, address: node.address });
        }
        return result;
    }
}

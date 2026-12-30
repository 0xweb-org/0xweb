import type { TIntentAccount } from '@dequanto/txs/agents/IntentsAgent';
import type { TEth } from '@dequanto/models/TEth';

export interface IIntentCall {
    sender?: Pick<TIntentAccount, 'address' | 'type'>;
    chainId: number;
    to: TEth.Address;
    data: TEth.Hex;
    value: string;
    abi: string;
}

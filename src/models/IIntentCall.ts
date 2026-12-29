import type { TEth } from '@dequanto/models/TEth';

export interface IIntentCall {
    chainId: number;
    to: TEth.Address;
    data: TEth.Hex;
    value: string;
    abi: string;
}

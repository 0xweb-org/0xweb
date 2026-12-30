import type { IAccount } from '@dequanto/models/TAccount';

export type AccountType =
    | Exclude<NonNullable<IAccount['type']>, 'impersonated' | 'intent'>
    | 'token'
    | 'contract';
export type AccountAddress = NonNullable<IAccount['address']>;
export type BrowserAccount = {
    name: string;
    address: AccountAddress;
    platform?: string;
    operatorId?: string;
    symbol?: string;
    decimals?: number;
    type: AccountType;
};

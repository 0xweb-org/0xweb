import type { IAccount } from '@dequanto/models/TAccount';
import { HttpClient } from '../clients/HttpClient';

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

export const accountTypes: Record<AccountType, string> = {
    eoa: 'EOA',
    safe: 'Safe',
    timelock: 'Timelock',
    zodiac: 'Zodiac',
    contract: 'Contract',
    token: 'Token',
    erc4337: 'ERC-4337',
};

const bookKey = '0xweb/accounts';
const recentKey = '0xweb/accounts/recent';

export class AccountsService {
    constructor(private storage: Storage = localStorage, private http = new HttpClient()) {}

    static id(account: BrowserAccount) {
        return (account.platform ?? '') + ':' + account.address.toLowerCase();
    }

    static requiresOperator(type: AccountType) {
        return ['timelock', 'safe', 'zodiac', 'erc4337'].includes(type);
    }

    static requiresChain(type: AccountType) {
        return this.requiresOperator(type) || type === 'token' || type === 'contract';
    }

    static validAddress(value: string): value is AccountAddress {
        return /^0x[0-9a-f]{40}$/i.test(value);
    }

    list(): BrowserAccount[] {
        return this.read(bookKey);
    }

    resolveOperators(account: BrowserAccount, platform: string): BrowserAccount[] {
        const book = this.list();
        const path = [account];
        while (path.at(-1).operatorId) {
            const id = path.at(-1).operatorId;
            const operator = book.find(x => AccountsService.id(x) === id);
            if (!operator || (operator.platform && operator.platform !== platform)
                || path.some(x => AccountsService.id(x) === id)) {
                throw new Error('Check the operator chain in your address book.');
            }
            path.push(operator);
        }
        return path;
    }

    async add(input: BrowserAccount): Promise<BrowserAccount> {
        const { type, platform, operatorId } = input;
        const name = input.name?.trim();
        const address = input.address?.trim();
        if (!name || !AccountsService.validAddress(address) || !Object.hasOwn(accountTypes, type)) {
            throw new Error('Provide a name, account type and a valid 20-byte address.');
        }
        // Only public metadata belongs in browser storage.
        const account: BrowserAccount = { type, address, name };
        if (AccountsService.requiresChain(type)) {
            if (!platform) {
                throw new Error('Select a network.');
            }
            account.platform = platform;
        }
        if (type === 'token') {
            if (!input.symbol?.trim() || !Number.isInteger(input.decimals) || input.decimals < 0 || input.decimals > 255) {
                throw new Error('Enter a symbol and whole token decimals between 0 and 255.');
            }
            account.symbol = input.symbol.trim();
            account.decimals = input.decimals;
        }
        if (AccountsService.requiresOperator(type)) {
            account.operatorId = operatorId;
        }
        this.validate(account);
        if (account.platform) {
            const code = await this.http.get<string>('/rpc/eth_getCode', {
                params: { chain: platform, arg0: address, arg1: 'latest' }
            });
            if (typeof code !== 'string' || !/^0x(?:[a-f0-9]{2})+$/i.test(code)) {
                throw new Error('No contract code found at this address on ' + platform + '.');
            }
        }
        // Re-read after the RPC in case another tab changed the book.
        const accounts = this.validate(account);
        this.storage.setItem(bookKey, JSON.stringify([...accounts, account]));
        return account;
    }

    private validate(account: BrowserAccount) {
        const accounts = this.list();
        if (accounts.some(x => AccountsService.id(x) === AccountsService.id(account))) {
            throw new Error('This address is already in the address book for this network.');
        }
        if (AccountsService.requiresOperator(account.type)) {
            const operator = accounts.find(x => AccountsService.id(x) === account.operatorId);
            if (!operator || (operator.platform && operator.platform !== account.platform)
                || operator.address.toLowerCase() === account.address.toLowerCase()
                || operator.type === 'token' || operator.type === 'contract') {
                throw new Error('Select a different saved operator on the same network.');
            }
        }
        return accounts;
    }

    remove(id: string) {
        const accounts = this.list();
        if (accounts.some(x => x.operatorId === id)) {
            throw new Error('This account is still used as an operator.');
        }
        this.storage.setItem(bookKey, JSON.stringify(accounts.filter(x => AccountsService.id(x) !== id)));
        this.storage.setItem(recentKey, JSON.stringify(this.recent().filter(x => AccountsService.id(x) !== id)));
    }

    recent(): BrowserAccount[] {
        return this.read(recentKey);
    }

    remember(account: BrowserAccount) {
        const { name, address, platform, type, symbol, decimals, operatorId } = account;
        const rest = this.recent().filter(x => AccountsService.id(x) !== AccountsService.id(account));
        this.storage.setItem(recentKey, JSON.stringify([
            { name, address, platform, type, symbol, decimals, operatorId }, ...rest.slice(0, 9)
        ]));
    }

    private read(key: string): BrowserAccount[] {
        const entries = JSON.parse(this.storage.getItem(key) ?? '[]');
        if (!Array.isArray(entries) || entries.some(x => !x || !AccountsService.validAddress(x.address)
            || typeof x.name !== 'string' || !Object.hasOwn(accountTypes, x.type))) {
            throw new Error('Invalid local address book data.');
        }
        return entries;
    }
}

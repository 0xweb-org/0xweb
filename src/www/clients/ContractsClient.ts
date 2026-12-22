import type { TAbiItem } from '@dequanto/types/TAbi';
import { HttpClient, HttpOptions } from './HttpClient';

export interface InstalledContract {
    name: string;
    address: string;
    platform: string;
}

export interface ContractReadOptions extends HttpOptions {
    block?: number | 'latest' | Date;
}

export class ContractsClient {
    constructor(private http = new HttpClient()) {}

    list(options: HttpOptions = {}) {
        return this.http.get<InstalledContract[]>('/c/list', options);
    }

    async abi(nameOrAddress: string, chain: string, options: HttpOptions = {}) {
        if (/^0x[\da-f]{40}$/i.test(nameOrAddress)) {
            const result = await this.http.get<Record<string, TAbiItem[]>>('/abi/get', {
                ...options, params: { contracts: nameOrAddress, chain }
            });
            const key = Object.keys(result).find(key => key.toLowerCase() === nameOrAddress.toLowerCase());
            if (key == null) {
                throw new Error('No ABI returned for this contract.');
            }
            return result[key];
        }
        return this.http.get<TAbiItem[]>('/c/abi/' + encodeURIComponent(nameOrAddress), options);
    }

    read(nameOrAddress: string, signature: string, chain: string, args: string[], options: ContractReadOptions = {}) {
        const { block, ...httpOptions } = options;
        return this.http.get<unknown>(`/c/read/${encodeURIComponent(nameOrAddress)}/${encodeURIComponent(signature)}`, {
            ...httpOptions,
            params: {
                chain,
                block: block instanceof Date ? block.toISOString() : block === 'latest' ? undefined : block,
                ...Object.fromEntries(args.map((value, i) => [`arg${i}`, value]))
            }
        });
    }
}

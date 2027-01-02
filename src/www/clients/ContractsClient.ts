import type { TAbiItem } from '@dequanto/types/TAbi';
import { HttpClient, HttpOptions } from './HttpClient';

export interface InstalledContract {
    name: string;
    address: string;
    platform: string;
}

export interface StorageVariable {
    name: string;
    type: string;
    slot: number | string;
    position: number;
}

export interface ContractInfo {
    address: string;
    contractName?: string;
    implementation?: string;
    files: { path: string; content: string }[];
}

export interface ContractReadOptions extends HttpOptions {
    block?: number | 'latest' | Date;
}

export interface ContractTimelinePoint {
    block: { number: number | null; timestamp: number | null };
    value: unknown;
    error: { message: string; code?: string | number } | null;
}

export interface ContractTimelineOptions extends HttpOptions {
    from: Date;
    to: Date;
    interval: string;
}

export class ContractsClient {
    constructor(private http = new HttpClient()) {}

    creation(address: string, chain: string, signal?: AbortSignal) {
        return this.http.get<{ block: number; timestamp: number; tx: string }>(
            '/c/creation/' + encodeURIComponent(address), { params: { chain }, signal }
        );
    }

    variables(target: string, chain: string, signal?: AbortSignal) {
        return this.http.get<StorageVariable[]>('/c/vars/' + encodeURIComponent(target), { params: { chain }, signal });
    }

    private storageUrl(command: 'var' | 'var-timeline', target: string, variable: string, args: string[]) {
        const path = variable + args.map(value => {
            if (/[\[\]'"]/.test(value)) {
                throw new Error('Unsupported character in storage key.');
            }
            if (/^\d+$/.test(value) && !Number.isSafeInteger(Number(value))) {
                throw new Error('This storage key exceeds the supported integer range.');
            }
            return '[' + value + ']';
        }).join('');
        return '/c/' + command + '/' + encodeURIComponent(target) + '/' + encodeURIComponent(path);
    }

    variable(target: string, name: string, chain: string, args: string[], options: ContractReadOptions) {
        const { block, signal } = options;
        return this.http.get<unknown>(this.storageUrl('var', target, name, args), {
            signal, params: { chain, block: block instanceof Date ? block.toISOString() : block === 'latest' ? undefined : block }
        });
    }

    variableTimeline(target: string, name: string, chain: string, args: string[], options: ContractTimelineOptions) {
        return this.http.get<ContractTimelinePoint[]>(this.storageUrl('var-timeline', target, name, args), {
            signal: options.signal,
            params: { chain, from: options.from.toISOString(), to: options.to.toISOString(), interval: options.interval }
        });
    }

    timeline(nameOrAddress: string, signature: string, chain: string, args: string[], options: ContractTimelineOptions) {
        return this.http.get<ContractTimelinePoint[]>(`/c/timeline/${encodeURIComponent(nameOrAddress)}/${encodeURIComponent(signature)}`, {
            signal: options.signal,
            params: {
                chain, from: options.from.toISOString(), to: options.to.toISOString(), interval: options.interval,
                ...Object.fromEntries(args.map((value, i) => [`arg${i}`, value]))
            }
        });
    }

    list(options: HttpOptions = {}) {
        return this.http.get<InstalledContract[]>('/c/list', options);
    }

    info(address: string, chain: string, options: HttpOptions = {}) {
        return this.http.get<ContractInfo>('/c/info/' + encodeURIComponent(address), {
            ...options, params: { chain }
        });
    }

    async abi(nameOrAddress: string, chain: string, options: HttpOptions = {}) {
        if (/^0x[\da-f]{40}$/i.test(nameOrAddress)) {
            const result = await this.http.get<Record<string, TAbiItem[]>>('/abi/get', {
                ...options, params: { contracts: nameOrAddress, chain }
            });
            const key = Object.keys(result ?? {}).find(key => key.toLowerCase() === nameOrAddress.toLowerCase());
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

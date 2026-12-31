import memd from 'memd';
import type { TAbiItem } from '@dequanto/types/TAbi';
import { $config } from '@dequanto/utils/$config';
import { HttpClient, HttpOptions } from './HttpClient';

export interface StandardAbi {
    id: string;
    name: string;
    description: string;
}

export class AbiClient {
    constructor(private http = new HttpClient()) {}

    @memd.deco.memoize({ clearOnReject: true })
    standards() {
        return this.http.get<StandardAbi[]>('/abi/standards');
    }

    @memd.deco.memoize({ clearOnReject: true, key: (_, id: string) => id.toLowerCase() })
    standard(id: string) {
        return this.http.get<StandardAbi & { abi: TAbiItem[] }>('/abi/standard/' + encodeURIComponent(id));
    }

    get(contracts: string, chainId: string | number = 1, options: HttpOptions = {}) {
        const chain = $config.getWeb3Options(Number(BigInt(chainId))).platform;
        return this.http.get<Record<string, TAbiItem[]>>('/abi/get', {
            ...options, params: { contracts, chain }
        });
    }
}

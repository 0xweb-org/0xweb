import { TAbiItem } from '@dequanto/types/TAbi';
import { $config } from '@dequanto/utils/$config';
import { HttpClient, HttpOptions } from './HttpClient';

export interface StandardAbi {
    id: string;
    name: string;
    description: string;
}

export class AbiClient {
    constructor(private http = new HttpClient()) {}

    standards(options: HttpOptions = {}) {
        return this.http.get<StandardAbi[]>('/abi/standards', options);
    }

    standard(id: string, options: HttpOptions = {}) {
        return this.http.get<StandardAbi & { abi: TAbiItem[] }>('/abi/standard/' + encodeURIComponent(id), options);
    }

    get(contracts: string, chainId: string | number = 1, options: HttpOptions = {}) {
        const chain = $config.getWeb3Options(Number(BigInt(chainId))).platform;
        return this.http.get<Record<string, TAbiItem[]>>('/abi/get', {
            ...options, params: { contracts, chain }
        });
    }
}

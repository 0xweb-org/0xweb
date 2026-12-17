import { HttpClient } from './HttpClient';
import { $config } from '@dequanto/utils/$config';

export interface SimulationResult {
    success: boolean;
    error?: string;
    receipt?: { status?: string | number; transactionHash?: string; logs?: unknown[] };
    logs?: unknown[];
    traces?: unknown;
}

export class SimulationClient {
    constructor(private http = new HttpClient()) {}

    simulate(tx: { chainId: string | number; from: string; to: string; data: string; value?: string | number | bigint; block?: number }, options: { signal?: AbortSignal } = {}) {
        const { chainId, ...body } = tx;
        const chain = $config.getWeb3Options(Number(BigInt(chainId))).platform;
        return this.http.post<SimulationResult>({ url: '/hardhat/simulate', body: { ...body, chain }, signal: options.signal });
    }
}

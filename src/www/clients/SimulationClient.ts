import { HttpClient } from './HttpClient';
import { $config } from '@dequanto/utils/$config';
import type { TEth } from '@dequanto/models/TEth';

export interface SimulationResult {
    success: boolean;
    error?: string;
    receipt?: TEth.TxReceipt;
    logs?: unknown[];
    traces?: unknown;
}

export class SimulationClient {
    constructor(private http = new HttpClient()) {}

    batch(chain: string, from: string, calls: { to: string, data: string, value: string }[], trace: boolean, signal: AbortSignal) {
        return this.http.post<SimulationResult[]>({
            url: '/hardhat/simulate-batch', body: { chain, from, batch: { calls }, trace }, signal
        });
    }

    simulate(tx: { chainId: string | number; from: string; to: string; data: string; value?: string | number | bigint; block?: number }, options: { signal?: AbortSignal } = {}) {
        const { chainId, ...body } = tx;
        const chain = $config.getWeb3Options(Number(BigInt(chainId))).platform;
        return this.http.post<SimulationResult>({ url: '/hardhat/simulate', body: { ...body, chain, raw: true }, signal: options.signal });
    }
}

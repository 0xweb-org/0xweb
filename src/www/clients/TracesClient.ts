import { HttpClient } from './HttpClient';
import { $config } from '@dequanto/utils/$config';
import type { $traces } from '@dequanto/utils/$traces';

export class TracesClient {
    constructor(private http = new HttpClient()) {}

    trace(tx: { chainId: string | number; from: string; to: string; data: string; value?: string | number | bigint; block?: number }, options: { signal?: AbortSignal } = {}) {
        const { chainId, ...body } = tx;
        const chain = $config.getWeb3Options(Number(BigInt(chainId))).platform;
        return this.http.post<$traces.TTraceResult>({ url: '/hardhat/trace', body: { ...body, chain }, signal: options.signal });
    }
}

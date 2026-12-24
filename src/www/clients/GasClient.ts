import { $config } from '@dequanto/utils/$config';
import { HttpClient } from './HttpClient';

type RequestOptions = { signal?: AbortSignal };

export interface GasTransaction {
    chainId: string | number | bigint;
    from: string;
    to: string;
    data: string;
    value?: string;
}

export interface GasPrice {
    chain: string;
    price: string;
    base: string | null;
    priority: string | null;
}

export class GasClient {
    constructor(private readonly http = new HttpClient()) {}

    async estimate({ chainId, ...tx }: GasTransaction, options: RequestOptions = {}) {
        const chain = this.getChain(chainId);
        return this.http.post<{ chain: string; gas: string }>({
            url: '/gas/estimate', body: { chain, ...tx }, signal: options.signal
        });
    }

    async getPrice(chainId: GasTransaction['chainId'], options: RequestOptions = {}) {
        return this.http.get<GasPrice>('/gas/price', {
            params: { chain: this.getChain(chainId) }, signal: options.signal
        });
    }

    async getEthPrice(options: RequestOptions = {}) {
        const result = await this.http.get<{ price: number; error?: { message: string } }>('/token/price/ETH', {
            params: { chain: 'eth' }, signal: options.signal
        });
        if (result.error || !Number.isFinite(result.price)) {
            throw new Error(result.error?.message || 'ETH price unavailable');
        }
        return result;
    }

    /** Preserve independent results so a price failure does not hide an estimation error. */
    async getQuote(tx: GasTransaction, options: RequestOptions = {}) {
        const [estimate, gasPrice, ethPrice] = await Promise.allSettled([
            this.estimate(tx, options),
            this.getPrice(tx.chainId, options),
            this.getEthPrice(options)
        ]);
        return {
            estimate: this.toValue(estimate),
            estimateError: this.toError(estimate),

            gasPrice: this.toValue(gasPrice),
            gasPriceError: this.toError(gasPrice),

            ethPrice: this.toValue(ethPrice),
            ethPriceError: this.toError(ethPrice)
        };
    }

    private toError(x: PromiseSettledResult<any>): Error | null{
        if (x.status !== 'rejected') {
            return null;
        }
        const reason = x.reason;
        return reason instanceof Error ? reason : new Error(reason?.message || String(reason));
    }
    private toValue <T> (x: PromiseSettledResult<T>): T | null {
        return x.status === 'fulfilled' ? x.value : null;
    }

    private getChain(chainId: GasTransaction['chainId']) {
        return $config.getWeb3Options(Number(BigInt(chainId))).platform;
    }
}

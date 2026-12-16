import type { TIntent } from '@dequanto/txs/agents/IntentsAgent';
import { HttpClient } from './HttpClient';

type RequestOptions = { signal?: AbortSignal };
type IntentSubmission = Pick<TIntent, 'transactionHash' | 'receipt'>;

/** The caller handles signing and broadcasting. */
export class IntentsClient {
    constructor(private readonly http = new HttpClient()) {}

    getIntents(options: RequestOptions = {}): Promise<TIntent[]> {
        return this.http.get<TIntent[]>('/intents/list', options);
    }

    getIntent(key: string, options: RequestOptions = {}): Promise<TIntent> {
        return this.http.get<TIntent>(this.getUrl(key, 'view'), options);
    }



    submitIntentReceipt(
        key: string,
        { transactionHash, receipt }: IntentSubmission = {},
        options: RequestOptions = {}
    ): Promise<{ key: string }> {
        if (!transactionHash && !receipt) {
            throw new Error('A transactionHash or receipt is required.');
        }
        return this.http.post<{ key: string }>({
            url: this.getUrl(key, 'submit'),
            body: { transactionHash, receipt },
            signal: options.signal
        });
    }

    private getUrl(key: string, action: 'view' | 'submit'): string {
        if (typeof key !== 'string' || !key.trim()) {
            throw new Error('An intent key is required.');
        }
        return '/intent/' + encodeURIComponent(key) + '/' + action;
    }
}

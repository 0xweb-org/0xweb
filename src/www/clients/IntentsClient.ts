import type { ArgumentEdit, IntentSettings, StoredIntent, StoredGroup } from '../../models/IntentData';
import type { IIntentCall } from '../../models/IIntentCall';
import type { TIntent, IGroupIntent, IIntentResult } from '@dequanto/txs/agents/IntentsAgent';
import { HttpClient } from './HttpClient';

type RequestOptions = { signal?: AbortSignal };
type IntentSubmission = Omit<IIntentResult, 'key'> & { directSender?: string, childKey?: string };

/** The caller handles signing and broadcasting. */
export class IntentsClient {
    constructor(private readonly http = new HttpClient()) {}

    getIntents(options: RequestOptions = {}): Promise<TIntent[]> {
        return this.http.get<TIntent[]>('/intents/list', options);
    }

    getIntent(key: string, options: RequestOptions = {}): Promise<TIntent> {
        return this.http.get<TIntent>(this.getUrl(key, 'view'), options);
    }

    removeIntent(key: string) {
        return this.http.post<{ key: string }>({ url: this.getUrl(key, 'remove'), body: {} });
    }

    save(intent: StoredIntent, previous?: IntentSettings) {
        return this.http.post<StoredIntent>({ url: this.getUrl(intent.key, 'save'), body: { intent, previous } });
    }

    groupIntents(keys: string[], options: RequestOptions = {}): Promise<IGroupIntent> {
        return this.http.post({ url: '/intents/group', body: { keys: keys.join(',') }, signal: options.signal });
    }

    appendCall(key: string, call: IIntentCall | IIntentCall[]) {
        return this.http.post<IGroupIntent>({ url: this.getUrl(key, 'append'), body: { call } });
    }

    updateArguments(key: string, edit: ArgumentEdit) {
        return this.http.post<TIntent>({ url: this.getUrl(key, 'edit'), body: { edit } });
    }

    updateGroup(key: string, keys: string[]): Promise<IGroupIntent> {
        return this.http.post({ url: this.getUrl(key, 'reorder'), body: { keys: keys.join(',') } });
    }

    submitIntent(
        key: string,
        update: IntentSubmission,
        options: RequestOptions = {}
    ): Promise<{ key: string, group?: StoredGroup }> {
        if (!update.submission && !update.transactionHash && !update.receipt) {
            throw new Error('A submission, transactionHash or receipt is required.');
        }
        return this.http.post<{ key: string, group?: StoredGroup }>({
            url: this.getUrl(key, 'submit'),
            body: update,
            signal: options.signal
        });
    }

    submitIntentReceipt(key: string, result: Pick<IntentSubmission, 'transactionHash' | 'receipt' | 'directSender'> = {}, options: RequestOptions = {}) {
        return this.submitIntent(key, result, options);
    }

    private getUrl(key: string, action: 'view' | 'save' | 'submit' | 'append' | 'edit' | 'reorder' | 'remove'): string {
        if (typeof key !== 'string' || !key.trim()) {
            throw new Error('An intent key is required.');
        }
        return '/intent/' + encodeURIComponent(key) + '/' + action;
    }
}

import type { ITxLogItem } from '@dequanto/txs/receipt/ITxLogItem';
import { Web3ClientFactory } from '@dequanto/clients/Web3ClientFactory';
import type { TEth } from '@dequanto/models/TEth';
import type { RpcSubscriptionStatus } from '@dequanto/rpc/RpcSubscription';
import { HttpClient } from './HttpClient';
import type { TAbiItem } from '@dequanto/types/TAbi';
import type { EventsChunk } from '../../services/ContractEventsService';
import type { SummaryChunk } from '../../services/ContractEventSummary';

interface EventsQuery {
    chain: string; from: string; to: string; cursor?: string;
    event: string; params?: Record<string, unknown>;
}

export interface EventsPage {
    logs: ITxLogItem[];
    next: string | null;
    scanned: { fromBlock: number; toBlock: number } | null;
}

export class EventsClient {
    private http = new HttpClient();

    loadParsed(address: string, abi: TAbiItem[], query: EventsQuery, signal: AbortSignal) {
        const { event, params, ...range } = query;
        return this.http.post<EventsPage>({
            url: `/c/events-parsed/${encodeURIComponent(address)}`, params: range,
            body: { abi, event, params, max: { blocks: 1_000, logs: 200 } }, signal
        });
    }

    async *streamHistory(address: string, abi: TAbiItem[], query: {
        chain: string;
        event: string[];
        fromBlock: number
    }, signal: AbortSignal) {
        const { chain, event, fromBlock } = query;
        if (!Number.isSafeInteger(fromBlock) || fromBlock < 0) {
            throw new Error('Invalid contract deployment block.');
        }
        const params = { chain, from: String(fromBlock) };
        const stream = this.http.postStream<EventsChunk>({
            url: '/c/events-parsed/' + encodeURIComponent(address), params,
            body: { abi, event, stream: true }, signal
        });
        let received = 0;
        for await (const chunk of stream) {
            if (chunk.type === 'completed') {
                if (chunk.totalEvents === received) {
                    return;
                }
                break;
            }
            received += chunk.logs.length;
            yield chunk;
        }
        throw new Error('Incomplete event stream. Refresh to retry.');
    }

    summary(address: string, abi: TAbiItem[], query: EventsQuery & { interval: string; values: Record<string, string> }, signal: AbortSignal) {
        const { chain, from, to, event, params } = query;
        return this.http.postStream<SummaryChunk>({
            url: `/c/events-summary/${encodeURIComponent(address)}`, params: { chain, from, to },
            body: { abi, event, params, values: query.values, interval: query.interval, stream: true }, signal
        });
    }

    listen(address: string, topics: (string | null)[], chainId: number, onLog: (log: TEth.Log) => void, onStatus: (status: string, description?: string) => void) {
        const controller = new AbortController();
        const { signal } = controller;
        const labels: Record<RpcSubscriptionStatus, [string, string?]> = {
            connected: ['Live', 'After reconnecting, check the Events tab for any missed logs.'],
            reconnecting: ['Reconnecting', 'The connection was lost. Retrying the subscription automatically.'],
            unavailable: ['Live unavailable', 'The RPC could not restore the subscription. Historical events remain available.'],
            closed: ['Paused']
        };
        const connect = async () => {
            const client = Web3ClientFactory.get(chainId, { ws: true });
            if (signal.aborted) {
                return;
            }
            const subscription = await client.subscribe('logs', {
                address: address as TEth.Address,
                topics: topics as (TEth.Hex | null)[]
            }, { signal });
            if (signal.aborted) {
                return;
            }
            subscription.subscribe(onLog);
            subscription.onStatus(status => {
                if (!signal.aborted) {
                    onStatus(...labels[status]);
                }
            });
        };
        onStatus('Connecting');
        void connect().catch((error) => {
            if (!signal.aborted) {
                onStatus('Live unavailable', error.message);
            }
        });
        return () => controller.abort();
    }
}

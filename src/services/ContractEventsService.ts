import { ContractEventSummary, SummaryChunk } from './ContractEventSummary';
import { BaseService } from './BaseService';
import { ContractService } from './ContractService';
import { ContractClassFactory } from '@dequanto/contracts/ContractClassFactory';
import { EventAbiIndex } from '@dequanto/indexer/EventAbiIndex';
import type { ITxLogItem } from '@dequanto/txs/receipt/ITxLogItem';
import { $require } from '@dequanto/utils/$require';
import { $contract } from '@dequanto/utils/$contract';
import { EventsIndexer } from '@dequanto/indexer/EventsIndexer';
import { ContractBase, TContractTypes } from '@dequanto/contracts/ContractBase';
import type { Web3Client } from '@dequanto/clients/Web3Client';
import type { TEth } from '@dequanto/models/TEth';
import type { TAbiItem } from '@dequanto/types/TAbi';
import { env } from 'atma-io';
import { ContractEventExport } from './ContractEventExport';
import { $console } from '@core/utils/$console';

type EventsQuery = { from: string; to: string; cursor?: string };

type ParsedStreamQuery = Omit<ParsedQuery, 'from' | 'to' | 'event'> & {
    from: string | number;
    to?: string;
    event?: string | string[];
};

type ParsedQuery = EventsQuery & {
    max?: { blocks?: number; block?: number; logs?: number };
    abi?: TAbiItem[] | string;
    event?: string;
    params?: Record<string, unknown> | string;
};

export type EventsChunk = {
    type: 'progress';
    logs: ITxLogItem[];
    blocks: { loaded: number; total: number };
    blocksPerSecond: number;
    timeLeftSeconds: number | null;
    cached: number;
    fetched: number;
} | { type: 'completed'; totalEvents: number; cached: number; fetched: number };

export class ContractEventsService extends BaseService {
    protected cacheDirectory = env.appdataDir.combine('.dequanto/0xweb/events/').toString();

    async loadParsed(address: string, query: ParsedQuery, signal?: AbortSignal) {
        if (query.max != null) {
            const { blocks, block, logs } = query.max;
            $require.True(block == null || blocks == null, 'Use either max.blocks or max.block');
            $require.True((blocks != null || block != null || logs != null) && Object.keys(query.max).every(key => ['blocks', 'block', 'logs'].includes(key)),
                'Provide max.blocks or max.logs');
            for (const [key, value] of Object.entries(query.max)) {
                $require.True(Number.isSafeInteger(value) && value > 0, `max.${key} must be a positive integer`);
            }
        }
        $require.True(!query.cursor || query.max != null, 'A cursor requires max');
        const prepared = await this.prepare(address, query);
        if (query.max == null) {
            const range = await this.resolveRange(prepared.contract.client, query, signal);
            const logs: ITxLogItem[] = [];
            for await (const chunk of this.stream(prepared, range, { signal })) {
                if (chunk.type === 'progress') {
                    logs.push(...chunk.logs);
                }
            }
            const scanned = range.first > range.last ? null : { fromBlock: range.first, toBlock: range.last };
            return { logs: logs.reverse(), scanned, next: null };
        }
        return this.loadPage(prepared.contract, prepared.name, query, prepared, signal);
    }

    async *summary(address: string, query: ParsedQuery & {
        interval?: string; values?: Record<string, string> | string
    }, signal?: AbortSignal): AsyncGenerator<SummaryChunk> {
        const summary = ContractEventSummary.create(query.from, query.to, query.interval);
        const prepared = await this.prepare(address, query);
        const values = typeof query.values === 'string' ? JSON.parse(query.values) : query.values;
        $require.True(values == null || typeof values === 'object' && !Array.isArray(values), 'Expected a non-indexed parameter dictionary');
        const add = ContractEventSummary.counter(summary, prepared.events, prepared.event, values);
        const range = await this.resolveRange(prepared.contract.client, query, signal);
        let lastUpdate: number;
        let reportedLogs = false;
        let blocks = { loaded: 0, total: Math.max(0, range.last - range.first + 1) };
        for await (const chunk of this.stream(prepared, range, { signal })) {
            if (chunk.type === 'completed') {
                yield { type: 'completed', blocks, summary, cached: chunk.cached, fetched: chunk.fetched, timeLeftSeconds: 0 };
                return;
            }
            for (const log of chunk.logs) {
                add(log);
            }
            blocks = chunk.blocks;
            if (lastUpdate == null || (!reportedLogs && summary.total > 0) || Date.now() - lastUpdate >= 1_000) {
                lastUpdate = Date.now();
                reportedLogs = summary.total > 0;
                yield {
                    type: 'progress', blocks, cached: chunk.cached, fetched: chunk.fetched,
                    timeLeftSeconds: chunk.timeLeftSeconds, summary: structuredClone(summary)
                };
            }
        }
    }

    async *loadParsedStream(address: string, query: ParsedStreamQuery, signal?: AbortSignal): AsyncGenerator<EventsChunk> {
        $require.True(!query.cursor && query.max == null, 'A full range stream cannot use max or a cursor');
        const prepared = await this.prepare(address, query);
        if (query.to == null) {
            const first = Number(query.from);
            $require.True(/^\d+$/.test(String(query.from)) && Number.isSafeInteger(first), 'Provide a decimal start block or both ISO dates');
            yield* this.stream(prepared, { first }, { signal });
            return;
        }
        const range = await this.resolveRange(prepared.contract.client, { from: String(query.from), to: query.to }, signal);
        yield* this.stream(prepared, range, { signal });
    }

    async exportParsed(address: string, query: ParsedQuery & { output?: string; format?: string }) {
        const prepared = await this.prepare(address, query);
        const abis = prepared.event === '*'
            ? [...prepared.events.byTopic.values()]
            : prepared.events.resolve([prepared.event]).map(topic => prepared.events.byTopic.get(topic));
        const range = await this.resolveRange(prepared.contract.client, query);
        const reportProgress = query.output != null && query.output !== 'std' && !$console.isJsonOnly();
        const stream = this.stream(prepared, range, { reportProgress });
        const result = await ContractEventExport.write(stream, abis, query);
        if ($console.isJsonOnly()) {
            return result;
        }
        if (result != null) {
            this.printLog(typeof result === 'string' ? result : JSON.stringify(result, null, 2));
        } else {
            this.printLog(`File cyan<${query.output}>`);
        }
        return result;
    }

    private async *stream(
        prepared: Awaited<ReturnType<ContractEventsService['prepare']>>,
        range: { first: number; last?: number },
        { signal, reportProgress }: { signal?: AbortSignal; reportProgress?: boolean }
    ): AsyncGenerator<EventsChunk> {
        const { contract, name, event, params } = prepared;
        const { first, last } = range;
        let total = last == null ? null : Math.max(0, last - first + 1);
        let fetched = 0, cached = 0, count = 0, loaded = 0;
        let lastReport = 0;
        if (total != null) {
            yield { type: 'progress', logs: [], blocks: { loaded, total }, fetched, cached, blocksPerSecond: 0, timeLeftSeconds: null };
        }

        if (total == null || total > 0) {
            signal?.throwIfAborted();
            const indexer = this.indexer(contract, name);
            const stream = indexer.getPastLogsStream(event, { fromBlock: first, toBlock: last, params });
            const started = Date.now();
            for await (const chunk of stream) {
                signal?.throwIfAborted();
                // For open-ended scans dequanto resolves the head once, before reading its cache.
                total ??= chunk.blocks.total;
                ({ fetched, cached } = chunk.infos);
                // Only split delivery to the consumer. Dequanto owns storage and RPC pagination.
                for (let i = 0; i < chunk.logs.length || i === 0; i += 200) {
                    const logs = chunk.logs.slice(i, i + 200);
                    count += logs.length;
                    const next = chunk.logs[i + 200];
                    loaded = next == null ? chunk.blocks.loaded
                        : Math.max(loaded, Math.min(chunk.blocks.loaded, next.blockNumber - first));
                    const speed = next == null ? chunk.blocksPerSecond : loaded * 1_000 / Math.max(1, Date.now() - started);
                    const eta = next == null ? chunk.timeLeftSeconds : speed ? (total - loaded) / speed : null;
                    const blocksPerSecond = Math.round(speed);
                    const timeLeftSeconds = eta == null ? null : Math.ceil(eta);
                    if (reportProgress && !next && (Date.now() - lastReport >= 2_000 || chunk.completed)) {
                        lastReport = Date.now();
                        const remaining = timeLeftSeconds == null ? '' : ` | ETA ${timeLeftSeconds}s`;
                        this.printLog(`Export: ${loaded}/${total} blocks (${(100 * loaded / total).toFixed(1)}%) | ${blocksPerSecond} b/s${remaining} | Logs: ${count} (${cached} cached, ${fetched} fetched)`);
                    }
                    yield { type: 'progress', logs, blocks: { loaded, total }, fetched, cached, blocksPerSecond, timeLeftSeconds };
                    signal?.throwIfAborted();
                }
            }
        }
        yield { type: 'completed', totalEvents: count, fetched, cached };
    }

    private async prepare<T extends string | string[]>(address: string, query: Pick<ParsedQuery, 'abi' | 'params'> & { event?: T }) {
        $require.Address(address, 'Invalid contract address');
        let abi: TAbiItem[] = typeof query.abi === 'string' ? JSON.parse(query.abi) : query.abi;
        if (abi == null) {
            const contract = await new ContractService(this.app).abi(address);
            abi = contract.abi.filter(item => item.type === 'event');
        }
        $require.True(Array.isArray(abi) && abi.every(item => item?.type === 'event'
            && typeof item.name === 'string' && Array.isArray(item.inputs)), 'Provide an array of event ABI items');

        const event = query.event ?? '*';
        const params = typeof query.params === 'string' ? JSON.parse(query.params) : query.params;
        const events = new EventAbiIndex(abi);
        if (Array.isArray(event)) {
            $require.True(event.length > 0 && event.every(item => typeof item === 'string' && item !== '*')
                && params == null, 'Stream explicit event signatures without indexed filters');
        } else if (params != null) {
            $require.True(typeof params === 'object' && !Array.isArray(params), 'Expected an indexed parameter dictionary');
            const [topic] = events.resolve([event]);
            const inputs = events.byTopic.get(topic)?.inputs;
            for (const key of Object.keys(params)) {
                const input = inputs?.find(x => x.indexed && x.name === key);
                $require.notNull(input, 'Unknown indexed parameter: ' + key);
                if (/^u?int\d*$/.test(input.type)) {
                    params[key] = BigInt(params[key]);
                }
            }
        }
        const chain = $require.notNull(this.app.chain, 'Provide --chain when no server chain is configured');
        const { contract } = ContractClassFactory.fromAbi(address.toLowerCase() as TEth.Address, abi, chain.client);
        // ABI changes can turn a cached <unknown> into a known event.
        const name = 'parsed-' + $contract.keccak256(JSON.stringify(abi));
        return { contract, name, event, params, events };
    }

    async load(address: string, params: EventsQuery & { topics?: string }) {
        $require.Address(address, 'Invalid contract address');
        const topics = params.topics ? JSON.parse(params.topics) : [];
        $require.True(Array.isArray(topics) && topics.length <= 4 && topics.every(x => x == null || /^0x[\da-f]{64}$/i.test(x)), 'Invalid event topics');
        const contract = new RawEventsContract(address.toLowerCase() as TEth.Address, this.app.chain.client, topics);
        const page = await this.loadPage(contract, 'raw-' + $contract.keccak256(JSON.stringify(topics).toLowerCase()), params);
        return { ...page, logs: page.logs.map(item => ({ ...item.log, blockTimestamp: item.blockTimestamp })) };
    }

    private indexer(contract: ContractBase, name: string) {
        return new EventsIndexer(contract, {
            initialBlockNumber: 0, name, fs: { directory: this.cacheDirectory }
        });
    }

    private async resolveRange(client: Web3Client, params: EventsQuery, signal?: AbortSignal) {
        const from = Date.parse(params.from) / 1_000;
        const to = Date.parse(params.to) / 1_000;
        $require.True(Number.isFinite(from) && Number.isFinite(to) && from >= 0 && from <= to, 'Provide a valid From / To range');
        signal?.throwIfAborted();
        const head = await client.getBlockNumber();
        const timestamps = new Map<number, number>();
        const block = async (n: number) => {
            signal?.throwIfAborted();
            if (!timestamps.has(n)) {
                timestamps.set(n, Number((await client.getBlock(n)).timestamp));
            }
            return timestamps.get(n);
        };
        // Exact inclusive date bounds, including chains with variable block times.
        const lowerBound = async (timestamp: number) => {
            let low = 0, high = head + 1;
            while (low < high) {
                const mid = Math.floor((low + high) / 2);
                if (await block(mid) < timestamp) {
                    low = mid + 1;
                } else {
                    high = mid;
                }
            }
            return low;
        };
        const first = await lowerBound(from);
        const last = (await lowerBound(Math.floor(to) + 1)) - 1;
        return { first, last };
    }

    private async loadPage(contract: ContractBase, name: string, params: ParsedQuery, parsed?: { event: string; params: Record<string, unknown> }, signal?: AbortSignal) {
        const { first, last: end } = await this.resolveRange(contract.client, params, signal);
        let last = end;
        let beforeIndex = Infinity;
        if (params.cursor) {
            const cursor = JSON.parse(params.cursor);
            $require.True(Number.isSafeInteger(cursor.block) && cursor.block >= 0
                && (cursor.index == null || Number.isSafeInteger(cursor.index) && cursor.index >= 0), 'Invalid events cursor');
            last = Math.min(last, cursor.block);
            beforeIndex = cursor.index ?? Infinity;
        }
        if (last < first) {
            return { logs: [], next: null, scanned: null };
        }
        const upper = last;
        const max = parsed ? params.max : { blocks: 1_000, logs: 200 };
        const blockLimit = max?.blocks ?? max?.block;
        const lower = blockLimit == null ? first : Math.max(first, upper - blockLimit + 1);
        const limit = max?.logs ?? Infinity;
        const page: ITxLogItem[] = [];
        const indexer = this.indexer(contract, name);
        // A logs-only cursor needs a newest-first search, while the indexer streams oldest first.
        // For an explicit block limit, pass the whole requested page to dequanto.
        let start = blockLimit == null ? Math.max(lower, last - 999) : lower;
        let next: { block: number; index?: number } = null;
        while (last >= lower) {
            signal?.throwIfAborted();
            const remaining = limit - page.length;
            const matches: ITxLogItem[] = [];
            const stream = indexer.getPastLogsStream(parsed?.event ?? '*', {
                fromBlock: start, toBlock: last, params: parsed?.params
            });
            for await (const chunk of stream) {
                signal?.throwIfAborted();
                for (const log of chunk.logs) {
                    if (Number(log.blockNumber) !== last || Number(log.logIndex) < beforeIndex) {
                        matches.push(log);
                    }
                }
                // Retain one extra record to detect a cursor inside a dense block.
                if (matches.length > remaining + 1) {
                    matches.splice(0, matches.length - remaining - 1);
                }
            }
            matches.reverse();
            const selected = matches.slice(0, remaining);
            for (const log of selected) {
                page.push(log);
            }
            if (matches.length > selected.length) {
                const tail = selected[selected.length - 1];
                next = { block: Number(tail.blockNumber), index: Number(tail.logIndex) };
                break;
            }
            if (start === lower || page.length === limit) {
                next = start > first ? { block: start - 1 } : null;
                break;
            }
            last = start - 1;
            start = Math.max(lower, last - 999);
            beforeIndex = Infinity;
        }
        return {
            logs: page,
            next: next == null ? null : JSON.stringify(next),
            scanned: { fromBlock: start, toBlock: upper }
        };
    }
}

// An empty ABI makes the wildcard stream retain the original RPC log.
class RawEventsContract extends ContractBase {
    declare Types: TContractTypes;
    abi: TAbiItem[] = [];

    constructor(address: TEth.Address, client: Web3Client, private topics: TEth.Hex[]) {
        // Do not register this storage-only ABI in the global contract registry.
        super(null, client, null);
        this.address = address;
    }

    protected override async $getPastLogsFilters(...args: Parameters<ContractBase['$getPastLogsFilters']>) {
        const filter = await super.$getPastLogsFilters(...args);
        filter.topics = this.topics;
        return filter;
    }
}

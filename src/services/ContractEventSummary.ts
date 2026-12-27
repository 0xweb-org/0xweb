import type { ITxLogItem } from '@dequanto/txs/receipt/ITxLogItem';
import { EventFragment } from '@dequanto/abi/fragments';
import type { EventAbiIndex } from '@dequanto/indexer/EventAbiIndex';

export interface EventSeries {
    event: string;
    signature: string;
    total: number;
    counts: number[];
}

export interface EventSummary {
    from: number;
    to: number;
    interval: number;
    total: number;
    series: EventSeries[];
}

export type SummaryChunk = {
    type: 'progress' | 'completed';
    summary: EventSummary;
    blocks: { loaded: number; total: number };
    cached: number;
    fetched: number;
    timeLeftSeconds: number | null;
};

export namespace ContractEventSummary {
    export function create(from: string, to: string, interval = 'auto'): EventSummary {
        const start = Date.parse(from) / 1_000;
        const end = Date.parse(to) / 1_000;
        const span = end - start;
        if (!Number.isFinite(span) || start < 0 || span < 0) {
            throw new Error('Provide a valid From / To range');
        }
        let seconds: number;
        if (interval === 'auto') {
            const day = 86_400;
            seconds = span <= 3_600 ? 60 : span <= day ? 600 : span <= 7 * day ? 3_600
                : span <= 31 * day ? 14_400 : span <= 366 * day ? day
                : Math.max(1, Math.ceil(span / (500 * 7 * day))) * 7 * day;
        } else {
            const match = /^(\d+)(m|h|d|w)$/.exec(interval);
            seconds = match && Number(match[1]) * ({ m: 60, h: 3_600, d: 86_400, w: 604_800 })[match[2]];
            if (!Number.isSafeInteger(seconds) || seconds <= 0 || span / seconds > 500) {
                throw new Error('Choose a positive interval in m, h, d or w with at most 500 buckets, or use auto.');
            }
        }
        return { from: start, to: end, interval: seconds, total: 0, series: [] };
    }

    export function counter(summary: EventSummary, events: EventAbiIndex, event: string, values?: Record<string, string>) {
        const size = Math.max(1, Math.ceil((summary.to - summary.from) / summary.interval));
        const rows = new Map<string, EventSeries>();
        const tests = Object.entries(values ?? {}).map(([position, expected]) => {
            const [topic] = events.resolve([event]);
            const i = Number(position);
            const input = events.byTopic.get(topic)?.inputs[i];
            if (!input || input.indexed || typeof expected !== 'string') {
                throw new Error('Provide non-indexed argument values by position for a single event');
            }
            return (log: ITxLogItem) => {
                const actual = log.arguments?.[i]?.value;
                if (actual == null) {
                    return false;
                }
                if (/^u?int\d*$/.test(input.type)) {
                    return BigInt(actual) === BigInt(expected);
                }
                if (/tuple|\[/.test(input.type)) {
                    return JSON.stringify(actual, (_, v) => typeof v === 'bigint' ? String(v) : v) === JSON.stringify(JSON.parse(expected));
                }
                if (/^(address|bytes)/.test(input.type)) {
                    return String(actual).toLowerCase() === expected.toLowerCase();
                }
                return String(actual) === expected;
            };
        });
        return (log: ITxLogItem) => {
            if (tests.length && !tests.every(test => test(log))) {
                return;
            }
            const topic = log.topic0?.toLowerCase();
            const key = log.event === '<unknown>' ? '*' : topic;
            let row = rows.get(key);
            if (!row) {
                const abi = events.byTopic.get(key);
                const signature = abi ? EventFragment.from(abi).format('sighash') : '*';
                row = { event: log.event, signature, total: 0, counts: Array(size).fill(0) };
                rows.set(key, row);
                summary.series.push(row);
            }
            // Buckets are half-open except for the inclusive end of the requested range.
            const index = Math.floor((log.blockTimestamp - summary.from) / summary.interval);
            row.counts[Math.max(0, Math.min(size - 1, index))]++;
            row.total++;
            summary.total++;
        };
    }
}

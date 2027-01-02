import alot from 'alot';
import type { ITxLogItem } from '@dequanto/txs/receipt/ITxLogItem';
import { $contract } from '@dequanto/utils/$contract';
import type { AppEventStream, EventPipe } from '../../../models/IContractApp';

export type AppRow = Record<string, any>;
export type Reducers = Record<string, (logs: ITxLogItem[]) => AppRow>;

export namespace EventsPipeline {
    export function process(logs: ITxLogItem[], streams: AppEventStream[], reducers: Reducers) {
        const sorted = logs.slice().sort((a, b) => a.blockNumber - b.blockNumber || a.logIndex - b.logIndex);
        const lists = new Map<string, AppRow[]>();
        for (const stream of streams) {
            for (const pipe of stream.pipes) {
                lists.set('$streams.' + stream.id + '.' + pipe.id, group(sorted, pipe, reducers));
            }
        }
        return lists;
    }

    function group(logs: ITxLogItem[], pipe: EventPipe, reducers: Reducers): AppRow[] {
        const topics = pipe.events?.map(signature => $contract.keccak256(signature).toLowerCase());
        return alot(logs)
            .filter(log => !topics || (log.topic0
                ? topics.includes(log.topic0.toLowerCase())
                : pipe.events.some(signature => signature.startsWith(log.event + '('))))
            .groupBy(log => {
                const value = field(log, pipe.groupBy);
                if (value == null) {
                    throw new Error('Missing ' + pipe.groupBy + ' for ' + log.event);
                }
                return /^0x/i.test(String(value)) ? String(value).toLowerCase() : String(value);
            })
            .map(({ key, values }) => {
                const row: AppRow = { key };
                if (pipe.pipes) {
                    for (const child of pipe.pipes) {
                        row[child.id] = group(values, child, reducers);
                    }
                    return pipe.pipes.some(child => row[child.id].length) ? row : null;
                }
                const result = reduce(values, pipe.reduce, reducers);
                if (pipe.filter && !Object.entries(pipe.filter).every(([path, value]) => field(result, path) === value)) {
                    return null;
                }
                return { key, ...result };
            })
            .filter(row => row != null)
            .toArray();
    }

    function field(item: AppRow, path: string) {
        if (path === '$event') {
            return item.event;
        }
        if (path.startsWith('$params.')) {
            return item.params?.[path.slice(8)];
        }
        throw new Error('Unknown event field ' + path);
    }

    function reduce(logs: ITxLogItem[], name: string, reducers: Reducers): AppRow {
        switch (name) {
            case 'first': return logs[0];
            case 'last': return logs[logs.length - 1];
            case 'count': return { count: logs.length };
            case 'list': return { list: logs };
        }
        if (!Object.hasOwn(reducers, name)) {
            throw new Error('Unknown event reducer ' + name);
        }
        return reducers[name](logs);
    }
}

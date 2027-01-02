import { AddressIdenticon } from '../../controls/ui/AddressIdenticon';
import { TxCallData } from '../../compos/TxCall/TxCallData';
import { AbiClient } from '../../clients/AbiClient';
import type { TAbiItem } from '@dequanto/types/TAbi';
import alot from 'alot';
import type { ITxLogItem } from '@dequanto/txs/receipt/ITxLogItem';
import { $contract } from '@dequanto/utils/$contract';
import { $date } from '@dequanto/utils/$date';
import type { AppRow } from '../streams/EventsPipeline';

export namespace TimelockData {
    const names = new Map(['PROPOSER_ROLE', 'EXECUTOR_ROLE', 'CANCELLER_ROLE', 'TIMELOCK_ADMIN_ROLE']
        .map(name => [$contract.keccak256(name).toLowerCase(), name] as const));

    export function operation(logs: ITxLogItem[]) {
        // A new index zero starts a new schedule for the same operation ID.
        const first = logs.slice().reverse().find(log => log.event === 'CallScheduled' && Number(log.params.index) === 0);
        if (!first) {
            throw new Error('Incomplete schedule for ' + logs[0].params.id);
        }
        const current = logs.slice(logs.indexOf(first));
        const calls = alot(current)
            .filter(log => log.event === 'CallScheduled')
            .map(({ params }) => ({
                index: Number(params.index),
                target: String(params.target),
                value: String(params.value),
                data: String(params.data)
            }))
            .sortBy(call => call.index)
            .toArray();
        if (!calls.every((call, index) => call.index === index)) {
            throw new Error('Missing scheduled call for ' + first.params.id);
        }
        const last = current[current.length - 1];
        return {
            id: first.params.id,
            events: logs,
            calls,
            scheduleHash: first.transactionHash,
            block: first.blockNumber,
            logIndex: first.logIndex,
            predecessor: String(first.params.predecessor),
            delay: Number(first.params.delay),
            lastEventTimestamp: last.blockTimestamp
        };
    }

    export async function review(calls: ReturnType<typeof operation>['calls'], chainId: number, labels: Map<string, string>, signal: AbortSignal) {
        const query = alot(calls)
            .filter(call => /^0x[0-9a-f]{8}/i.test(call.data))
            .groupBy(call => call.target.toLowerCase())
            .map(group => group.key + ':' + alot(group.values).map(call => call.data.slice(0, 10)).distinct().toArray().join(','))
            .toArray().join(';');
        const abis = new Map<string, TAbiItem[]>();
        if (query) {
            try {
                const result = await new AbiClient().get(query, chainId, { signal });
                for (const [address, entries] of Object.entries(result)) {
                    abis.set(address.toLowerCase(), entries.flat().filter(entry => entry.type === 'function'));
                }
            } catch {
                // Raw calls remain available when the explorer cannot resolve a target.
                signal.throwIfAborted();
            }
        }
        return calls.map(({ target, value, data, index }) => {
            const address = target.toLowerCase();
            const call = TxCallData.decode({ to: target, value, data }, abis.get(address), index);
            return {
                ...call,
                target: labels.get(address) || call.target
            };
        });
    }

    export function roles(rows: AppRow[], labels = new Map<string, string>()) {
        return rows.map(row => ({
            id: row.key,
            name: /^0x0+$/.test(row.key) ? 'DEFAULT_ADMIN_ROLE' : names.get(row.key) ?? row.key,
            members: row.members.map(member => ({
                address: member.key,
                icon: AddressIdenticon.toDataUrl(member.key),
                name: labels.get(member.key.toLowerCase())
            }))
        }));
    }

    function transactions(events: ITxLogItem[], explorer: string) {
        const labels = {
            CallScheduled: 'Scheduled',
            CallExecuted: 'Executed',
            Cancelled: 'Cancelled'
        };
        // Batches emit one log per call. A single transaction can also perform different actions.
        return alot(events)
            .distinctBy(log => log.event + ':' + (log.transactionHash ?? log.id))
            .map(log => {
                const hash = log.transactionHash;
                return {
                    label: labels[log.event],
                    block: log.blockNumber,
                    date: log.blockTimestamp ? new Date(log.blockTimestamp * 1_000).toLocaleString() : '',
                    hash,
                        url: hash && explorer ? explorer + '/tx/' + encodeURIComponent(hash) : ''
                };
            })
            .toArray();
    }

    export function operations(rows: AppRow[], now: number, cancelLabel?: string, explorer = '') {
        return rows.sort((a, b) => b.block - a.block || b.logIndex - a.logIndex).map(row => {
            const timestamp = Number(row.timestamp);
            const hasPredecessor = !/^0x0{64}$/.test(row.predecessor);
            if (!Number.isSafeInteger(timestamp) || hasPredecessor && !Number.isSafeInteger(Number(row.predecessorTimestamp))) {
                throw new Error('Invalid timestamp for ' + row.id);
            }
            return {
                ...row as ReturnType<typeof operation>,
                ...state(timestamp, now, !hasPredecessor || Number(row.predecessorTimestamp) === 1),
                hasPredecessor,
                review: null as Awaited<ReturnType<typeof review>>,
                decoding: false,
                preparing: false,
                executionError: '',
                rowAction: timestamp > 1 ? cancelLabel : null,
                shortId: row.id.slice(0, 12) + '...' + row.id.slice(-8),
                countLabel: row.calls.length === 1 ? '1 call' : row.calls.length + ' calls',
                timeLabel: row.lastEventTimestamp != null
                    ? new Date(row.lastEventTimestamp * 1_000).toLocaleString()
                    : '\u2014',
                eta: timestamp > 1 ? new Date(timestamp * 1_000).toLocaleString() : '',
                transactions: transactions(row.events, explorer),
                duration: $date.formatTimespan(row.delay * 1_000) || '0s'
            };
        });
    }

    function state(timestamp: number, now: number, predecessorDone: boolean) {
        if (timestamp === 0) {
            return { label: 'Cancelled', tone: 'neutral' };
        }
        if (timestamp === 1) {
            return {
                label: 'Executed',
                tone: 'neutral'
            };
        }
        if (timestamp > now) {
            return {
                label: 'Waiting',
                tone: 'warning'
            };
        }
        if (!predecessorDone) {
            return { label: 'Blocked', tone: 'warning' };
        }
        return { label: 'Ready', tone: 'success' };
    }
}

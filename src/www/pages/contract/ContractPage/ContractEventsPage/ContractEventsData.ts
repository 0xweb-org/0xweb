import { TimelineChartScale } from '../../../../compos/TimelineChart/TimelineChartScale';
import { $abi } from '@dequanto/abi/$abi';
import { $abiUtils } from '@dequanto/utils/$abiUtils';
import { EventFragment } from '@dequanto/abi/fragments';
import type { TAbiItem, TAbiInput } from '@dequanto/types/TAbi';
import type { ITxLogItem } from '@dequanto/txs/receipt/ITxLogItem';

export interface EventFilter {
    abi: TAbiInput;
    name: string;
    value: string;
    error: string;
    hashed: boolean;
}

export namespace ContractEventsData {
    export function stringify(value: unknown): string {
        return typeof value === 'object' ? JSON.stringify(value, (_, x) => typeof x === 'bigint' ? x.toString() : x) : String(value);
    }

    export function filters(abi: TAbiItem): EventFilter[] {
        return (abi?.inputs ?? []).map((input, i) => ({
            abi: input, name: input.name || `arg${i}`, value: '', error: '',
            hashed: !!input.indexed && (['string', 'bytes'].includes(input.type) || /tuple|\[/.test(input.type))
        }));
    }

    export function query(abi: TAbiItem, filters: EventFilter[], streaming: boolean) {
        const topics: (string | null)[] = streaming && abi && !abi.anonymous ? [EventFragment.from(abi).topicHash] : [];
        const params: Record<string, unknown> = {};
        for (const field of filters) {
            field.error = '';
            let encoded: string = null;
            let value: unknown = field.value.trim();
            if (field.value.trim()) {
                try {
                    if (field.hashed) {
                        if (!/^0x[\da-f]{64}$/i.test(field.value)) {
                            throw new Error('Enter the 32-byte indexed topic hash.');
                        }
                        encoded = field.value;
                    } else {
                        if (/tuple|\[/.test(field.abi.type)) {
                            value = JSON.parse(field.value);
                        } else if (field.abi.type === 'bool') {
                            if (!['true', 'false'].includes(field.value)) {
                                throw new Error('Enter true or false.');
                            }
                            value = field.value === 'true';
                        }
                        encoded = $abiUtils.encode([field.abi], [value]);
                    }
                } catch (error) {
                    field.error = error.message;
                }
            }
            if (streaming && field.abi.indexed) {
                topics.push(encoded);
            } else if (field.abi.indexed && field.value.trim()) {
                params[field.name] = value;
            }
        }
        if (filters.some(field => field.error)) {
            throw new Error('Correct the parameter filters before loading.');
        }
        return { topics, params: Object.keys(params).length ? params : undefined };
    }

    export function parsedRow(item: ITxLogItem, byTopic: Map<string, TAbiItem>, explorer: string) {
        const abi = item.event === '<unknown>' ? null : byTopic.get(item.topic0?.toLowerCase());
        return formatRow(item, abi, explorer, abi ? item.arguments : []);
    }

    export function row(log: any, abis: TAbiItem[], explorer: string) {
        let abi: TAbiItem;
        try {
            abi = $abi.findAbiForLog(log, abis);
            const decoded = abi ? $abi.decodeLog(log, abi) : null;
            return formatRow(log, abi, explorer, decoded?.arguments);
        } catch (e) {
            return formatRow(log, abi, explorer, [], e.message);
        }
    }

    function previewValue(type: string, value: string) {
        if (type === 'address' || /^bytes\d*$/.test(type)) {
            const text = value.length > 12 ? value.slice(0, 6) + '\u2026' + value.slice(-4) : value;
            return { text, tone: type === 'address' ? 'address' : 'hex' };
        }
        if (/^u?int\d*$/.test(type)) {
            const decimals = type === 'uint256' ? TimelineChartScale.decimals([value], 'auto', '') : 0;
            const text = TimelineChartScale.format(value, decimals) + TimelineChartScale.suffix(decimals);
            return { text, tone: 'number' };
        }
        return { text: value, tone: type === 'bool' ? 'boolean' : 'string' };
    }

    function formatRow(log: any, abi: TAbiItem, explorer: string, values: ITxLogItem['arguments'] = [], error = '') {
        const args = values.map((arg, i) => {
            const input = abi.inputs[i];
            const value = stringify(arg.value);
            return {
                name: input.name || `arg${i}`, type: input.type,
                value, preview: previewValue(input.type, value),
                numeric: /^u?int\d*$/.test(input.type), address: input.type === 'address'
            };
        });
        return {
            key: `${log.blockHash}:${log.transactionHash}:${Number(log.logIndex)}`,
            log, abi, args, error, name: abi?.name || log.event || 'Unknown event',
            signature: abi ? EventFragment.from(abi).format('full') : log.topic0 || log.topics?.[0] || 'Anonymous event',
            preview: args.map(x => `${x.name}: ${x.value}`).join(' · ') || 'Raw event data',
            block: Number(log.blockNumber), index: Number(log.logIndex),
            time: log.blockTimestamp != null ? new Date(Number(log.blockTimestamp) * 1_000).toLocaleString() : 'Live',
            tx: log.transactionHash, txShort: `${log.transactionHash?.slice(0, 10)}…${log.transactionHash?.slice(-6)}`,
            txUrl: explorer ? `${explorer.replace(/\/$/, '')}/tx/${log.transactionHash}` : '',
            raw: log.log || log.topics ? stringify(log.log ?? log) : null,
            expanded: false, arrival: null as number | null, color: ''
        };
    }

    export function matches(row: ReturnType<typeof ContractEventsData.row>, selected: TAbiItem, fields: EventFilter[]) {
        if (!selected) {
            return true;
        }
        if (!row.abi) {
            return !selected.anonymous && row.log.topics?.[0] === EventFragment.from(selected).topicHash
                && !fields.some(field => !field.abi.indexed && field.value.trim());
        }
        if (EventFragment.from(row.abi).format('sighash') !== EventFragment.from(selected).format('sighash')) {
            return false;
        }
        return fields.every((field, i) => {
            if (!field.value.trim() || field.abi.indexed) {
                return true;
            }
            try {
                const value = row.args[i]?.value;
                if (/^u?int\d*$/.test(field.abi.type)) {
                    return BigInt(value) === BigInt(field.value);
                }
                if (/^(address|bytes)/.test(field.abi.type)) {
                    return value.toLowerCase() === field.value.toLowerCase();
                }
                if (/tuple|\[/.test(field.abi.type)) {
                    return stringify(JSON.parse(value)) === stringify(JSON.parse(field.value));
                }
                return value === field.value;
            } catch {
                return false;
            }
        });
    }
}

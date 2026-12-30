import { ContractsClient } from '../../clients/ContractsClient';
import { FunctionFragment } from '@dequanto/abi/fragments';
import type { TAbiItem } from '@dequanto/types/TAbi';

export interface TimelineRequest {
    address: string;
    chain: string;
    abi: TAbiItem;
    variable?: string;
    args?: string[];
    fromTimestamp: Date;
    toTimestamp: Date;
    interval: string;
}

export class TimelineDataLoader {
    constructor(private client = new ContractsClient()) {}

    load(request: TimelineRequest, signal?: AbortSignal) {
        const { abi, fromTimestamp, toTimestamp, interval } = request;
        if (abi?.type !== 'function' || !['view', 'pure'].includes(abi.stateMutability)) {
            throw new Error('Select a view or pure function.');
        }
        if (!Number.isFinite(fromTimestamp.getTime()) || !Number.isFinite(toTimestamp.getTime()) || fromTimestamp >= toTimestamp) {
            throw new Error('Select valid dates with From earlier than To.');
        }
        if (toTimestamp.getTime() > Date.now()) {
            throw new Error('To cannot be in the future.');
        }
        const duration = interval.trim().replace(/\s+/g, '');
        if (!/^\d+(?:\.\d+)?(?:ms|s|m|h|d|w|months?)?$/.test(duration) || parseFloat(duration) <= 0) {
            throw new Error('Enter a positive interval, for example 6h, 30m, 1month, or 86400 seconds.');
        }
        if ((request.args?.length ?? 0) !== (abi.inputs?.length ?? 0)) {
            throw new Error('Provide all function arguments before loading the timeline.');
        }
        for (const [i, input] of (abi.inputs ?? []).entries()) {
            const value = request.args[i]?.trim();
            if (!value || input.type === 'address' && !/^0x[\da-f]{40}$/i.test(value)
                || input.type === 'bytes32' && !/^0x[\da-f]{64}$/i.test(value)) {
                throw new Error(`Provide a valid ${input.type} value for ${input.name || `arg${i}`}.`);
            }
        }
        if (request.variable) {
            return this.client.variableTimeline(request.address, request.variable, request.chain, request.args ?? [], {
                from: fromTimestamp, to: toTimestamp, interval: duration, signal
            });
        }
        return this.client.timeline(request.address, FunctionFragment.from(abi).format('full'), request.chain, request.args ?? [], {
            from: fromTimestamp, to: toTimestamp, interval: duration, signal
        });
    }
}

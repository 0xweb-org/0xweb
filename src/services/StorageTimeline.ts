import { BlockDateResolver } from '@dequanto/blocks/BlockDateResolver';
import type { Web3Client } from '@dequanto/clients/Web3Client';
import type { TEth } from '@dequanto/models/TEth';
import type { ISlotVarDefinition } from '@dequanto/solidity/SlotsParser/models';
import { SlotsStorage } from '@dequanto/solidity/SlotsStorage';
import { SlotsStorageTransport } from '@dequanto/solidity/storage/SlotsStorageTransport';
import { $date } from '@dequanto/utils/$date';

type Bound = { block?: number; timestamp?: number };

export namespace StorageTimeline {
    export async function load(client: Web3Client, address: TEth.Address, slots: ISlotVarDefinition[], path: string, filter: {
        from: Bound; to?: Bound; interval: string | number; timestampSampleEvery?: number
    }) {
        if (!path?.trim()) {
            throw new Error('Provide a storage variable path.');
        }
        if (filter.from.timestamp != null && filter.to?.timestamp != null && filter.from.timestamp > filter.to.timestamp) {
            throw new Error('The start date must not be after the end date.');
        }
        const seconds = typeof filter.interval === 'number' || /^\d+(?:\.\d+)?$/.test(filter.interval)
            ? Number(filter.interval) : $date.parseTimespan(filter.interval, { get: 's' });
        if (!Number.isFinite(seconds) || seconds <= 0 || !Number.isFinite(client.blockTimeAvg) || client.blockTimeAvg <= 0) {
            throw new Error('Interval and average block time must be positive.');
        }
        const resolver = new BlockDateResolver(client);
        const resolve = (bound: Bound) => bound?.timestamp != null
            ? resolver.getBlockNumberFor(new Date(bound.timestamp * 1_000))
            : bound?.block ?? client.getBlockNumberCached();
        const from = await resolve(filter.from);
        const to = await resolve(filter.to);
        if (!Number.isSafeInteger(from) || from < 0 || !Number.isSafeInteger(to) || to < from) {
            throw new Error('Invalid storage timeline range.');
        }
        const step = Math.max(1, Math.min(Number.MAX_SAFE_INTEGER, Math.round(seconds * 1_000 / client.blockTimeAvg)));
        const count = Math.ceil((to - from) / step) + 1;
        if (count > 240) {
            throw new Error('Storage timeline exceeds 240 points. Increase the interval or narrow the range.');
        }
        const numbers = Array.from({ length: count }, (_, i) => Math.min(from + i * step, to));
        const blocks = await resolver.getTimestamps(numbers, {
            sampleEvery: filter.timestampSampleEvery ?? Math.max(1, Math.floor(count / 10))
        });
        const batch = new StorageBatch(client, address);
        return Promise.all(blocks.map(async block => {
            const transport = new TimelineTransport(client, address, block.number, batch);
            try {
                const value = await new SlotsStorage(transport, slots).get(path);
                return { block, value, error: null };
            } catch (error) {
                return { block, value: null, error: { message: error.message } };
            }
        }));
    }
}

// Coalesce reads across blocks, including follow-up slots for strings and structs.
class StorageBatch {
    private pending: { slot: bigint; block: number; resolve(value: TEth.Hex): void; reject(error: Error): void }[] = [];

    constructor(private client: Web3Client, private address: TEth.Address) {}

    read(slot: bigint, block: number) {
        return new Promise<TEth.Hex>((resolve, reject) => {
            this.pending.push({ slot, block, resolve, reject });
            if (this.pending.length === 1) {
                setImmediate(() => this.flush());
            }
        });
    }

    private async flush() {
        const pending = this.pending;
        this.pending = [];
        try {
            const results = await this.client.batch(pending.map(({ slot, block }) => ({
                method: 'eth_getStorageAt',
                params: [this.address, '0x' + slot.toString(16), '0x' + block.toString(16)]
            })), { allowErrors: true });
            pending.forEach(({ resolve, reject }, index) => {
                const result = results[index];
                if (typeof result === 'string') {
                    resolve(result as TEth.Hex);
                } else {
                    reject(new Error(result?.error?.message ?? 'Missing storage value'));
                }
            });
        } catch (error) {
            pending.forEach(item => item.reject(error));
        }
    }
}

class TimelineTransport extends SlotsStorageTransport {
    constructor(client: Web3Client, address: TEth.Address, private block: number, private batch: StorageBatch) {
        super(client, address, { blockNumber: block });
    }

    protected getStorageAtInner(slot: number | bigint | TEth.Hex) {
        return this.batch.read(BigInt(slot), this.block);
    }
}

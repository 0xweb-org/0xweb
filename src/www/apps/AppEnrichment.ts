import type { Web3Client } from '@dequanto/clients/Web3Client';
import type { TEth } from '@dequanto/models/TEth';
import { $abiUtils } from '@dequanto/utils/$abiUtils';
import type { AppListView } from '../../models/IContractApp';
import type { AppRow } from './streams/EventsPipeline';

export namespace AppEnrichment {
    export async function load(client: Web3Client, address: TEth.Address, blockNumber: number,
        view: AppListView, rows: AppRow[], signal: AbortSignal) {
        const requests = new Map<string, {
            abi: ReturnType<typeof $abiUtils.parseAbi>;
            params: any[];
            assign: ((value: unknown) => void)[];
        }>();
        for (const read of view.enrich ?? []) {
            const abi = $abiUtils.parseAbi(read.abi);
            for (const row of rows) {
                const params = read.args.map(ref => {
                    if (!ref.startsWith('$row.') || row[ref.slice(5)] == null) {
                        throw new Error('Missing enrichment argument ' + ref);
                    }
                    return row[ref.slice(5)];
                });
                if (read.skipZero && params.some(param => /^0x0+$/i.test(param))) {
                    continue;
                }
                const key = JSON.stringify([read.abi, params], (_, value) => typeof value === 'bigint' ? String(value) : value);
                if (!requests.has(key)) {
                    requests.set(key, {
                        abi,
                        params,
                        assign: []
                    });
                }
                requests.get(key).assign.push(value => row[read.as] = value);
            }
        }
        const entries = [...requests.values()];
        for (let i = 0; i < entries.length; i += 50) {
            signal.throwIfAborted();
            const batch = entries.slice(i, i + 50);
            const values = await client.readContractBatch(batch.map(({ abi, params }) => ({
                address,
                abi,
                method: abi.name,
                params,
                blockNumber
            })));
            signal.throwIfAborted();
            batch.forEach((request, index) => {
                if (values[index] == null || values[index] instanceof Error) {
                    throw new Error('Failed to read ' + request.abi.name);
                }
                request.assign.forEach(assign => assign(values[index]));
            });
        }
    }
}

import { Web3ClientFactory } from '@dequanto/clients/Web3ClientFactory';
import type { TEth } from '@dequanto/models/TEth';
import type { ITxLogItem } from '@dequanto/txs/receipt/ITxLogItem';
import { $abiUtils } from '@dequanto/utils/$abiUtils';
import { $date } from '@dequanto/utils/$date';
import type { IContractApp } from '../../models/IContractApp';
import { AppStreams } from '../../models/AppStreams';
import { ContractsClient } from '../clients/ContractsClient';
import { EventsClient } from '../clients/EventsClient';
import type { AppContract } from './AppResolver';
import { EventsPipeline, type Reducers } from './streams/EventsPipeline';
import { AppEnrichment } from './AppEnrichment';

export namespace AppDataLoader {
    export async function load(app: IContractApp, contract: AppContract, reducers: Reducers,
        signal: AbortSignal, progress: (percent: number, message: string) => void) {
        const { chain, chainId } = contract;
        const address = contract.address as TEth.Address;
        progress(0, 'Resolving contract creation...');
        const creation = await new ContractsClient().creation(address, chain, signal);
        signal.throwIfAborted();
        const query = {
            chain,
            event: AppStreams.signatures(app),
            fromBlock: creation.block
        };
        const abi = contract.abi.filter(item => item.type === 'event');
        const logs: ITxLogItem[] = [];
        let blockNumber: number;
        progress(0, 'Loading events since deployment...');
        for await (const chunk of new EventsClient().streamHistory(address, abi, query, signal)) {
            signal.throwIfAborted();
            blockNumber = creation.block + chunk.blocks.total - 1;
            logs.push(...chunk.logs);
            const percent = Math.min(99, Math.floor(100 * chunk.blocks.loaded / chunk.blocks.total));
            progress(percent, 'Loading events ' + percent + '% - ' + logs.length.toLocaleString() + ' received');
        }
        signal.throwIfAborted();
        if (!Number.isSafeInteger(blockNumber) || blockNumber < creation.block) {
            throw new Error('Missing snapshot block in the event stream.');
        }

        progress(100, 'Processing events...');
        const lists = EventsPipeline.process(logs, app.streams, reducers);
        logs.length = 0;
        progress(100, 'Reading contract state...');
        const client = await Web3ClientFactory.getAsync(chainId);
        signal.throwIfAborted();
        const block = await client.getBlock(blockNumber);
        const metrics = [];
        for (const view of app.views) {
            signal.throwIfAborted();
            if (view.kind === 'list') {
                const rows = lists.get(view.source);
                if (!rows) {
                    throw new Error('Unknown stream source ' + view.source);
                }
                await AppEnrichment.load(client, address, blockNumber, view, rows, signal);
                continue;
            }
            const abi = $abiUtils.parseAbi(view.abi);
            const result = await client.readContract({
                address,
                abi,
                method: abi.name,
                params: [],
                blockNumber
            });
            if (result == null) {
                throw new Error('No result for ' + view.title);
            }
            metrics.push({
                title: view.title,
                value: view.format === 'duration' ? $date.formatTimespan(Number(result) * 1_000) || '0s' : String(result)
            });
        }
        signal.throwIfAborted();
        return {
            metrics,
            lists,
            timestamp: Number(block.timestamp),
            snapshot: 'Deployed ' + new Date(creation.timestamp * 1_000).toLocaleDateString()
                + ' - Blocks ' + creation.block + ' to ' + blockNumber
        };
    }
}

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

type Progress = (percent: number, message: string) => void;

// One deployment-to-snapshot stream per mounted contract, shared across app switches.
export class AppHistory {
    private request: AbortController;
    private pending: ReturnType<typeof AppDataLoader.history>;
    private progress: Progress;
    private percent = 0;
    private message = '';

    constructor(private contract: AppContract, private apps: IContractApp[]) {}

    get(signal: AbortSignal, progress: Progress) {
        this.progress = (percent, message) => {
            if (!signal.aborted) {
                progress(percent, message);
            }
        };
        if (!this.pending) {
            const request = this.request = new AbortController();
            this.pending = AppDataLoader.history(this.apps, this.contract, request.signal, (percent, message) => {
                if (!request.signal.aborted) {
                    this.percent = percent;
                    this.message = message;
                    this.progress?.(percent, message);
                }
            }).catch(error => {
                if (this.request === request) {
                    this.pending = null;
                }
                throw error;
            });
        } else {
            progress(this.percent, this.message);
        }
        return this.pending;
    }

    reset() {
        this.request?.abort();
        this.pending = null;
        this.progress = null;
    }
}

export namespace AppDataLoader {
    export async function history(apps: IContractApp[], contract: AppContract, signal: AbortSignal, progress: Progress) {
        const { chain } = contract;
        const address = contract.address as TEth.Address;
        progress(0, 'Resolving contract creation...');
        const creation = await new ContractsClient().creation(address, chain, signal);
        signal.throwIfAborted();
        const query = {
            chain,
            event: [...new Set(apps.flatMap(app => AppStreams.signatures(app)))],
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

        return { creation, blockNumber, logs };
    }

    export async function load(app: IContractApp, contract: AppContract, reducers: Reducers,
        history: AppHistory, signal: AbortSignal, progress: Progress) {
        const { chainId } = contract;
        const address = contract.address as TEth.Address;
        const { creation, blockNumber, logs } = await history.get(signal, progress);
        signal.throwIfAborted();
        progress(100, 'Processing events...');
        const lists = EventsPipeline.process(logs, app.streams, reducers);
        const needsState = app.views.some(view => view.kind === 'read' || view.enrich?.length);
        if (needsState) {
            progress(100, 'Reading contract state...');
        }
        const client = needsState ? await Web3ClientFactory.getAsync(chainId) : null;
        signal.throwIfAborted();
        const block = client ? await client.getBlock(blockNumber) : null;
        const metrics = [];
        for (const view of app.views) {
            signal.throwIfAborted();
            if (view.kind === 'list') {
                const rows = lists.get(view.source);
                if (!rows) {
                    throw new Error('Unknown stream source ' + view.source);
                }
                if (view.enrich?.length) {
                    await AppEnrichment.load(client, address, blockNumber, view, rows, signal);
                }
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
            timestamp: block ? Number(block.timestamp) : null,
            snapshot: 'Deployed ' + new Date(creation.timestamp * 1_000).toLocaleDateString()
                + ' - Blocks ' + creation.block + ' to ' + blockNumber
        };
    }
}

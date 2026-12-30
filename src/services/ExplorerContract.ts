import type { IPlatformTools } from '@dequanto/chains/PlatformFactory';
import type { IBlockchainExplorer } from '@dequanto/explorer/IBlockchainExplorer';
import type { TAddress } from '@dequanto/models/TAddress';
import type { TAbiItem } from '@dequanto/types/TAbi';
import { $address } from '@dequanto/utils/$address';
import { $require } from '@dequanto/utils/$require';

export namespace ExplorerContract {
    // Keep cache keys identical across the ABI, source and storage endpoints.
    export async function abi(explorer: IBlockchainExplorer, address: TAddress, override?: string) {
        const key = address.toLowerCase() as TAddress;
        const result = override
            ? await explorer.getContractAbi(key, { implementation: override })
            : await explorer.getContractAbi(key);
        const abi: TAbiItem[] = typeof result?.abi === 'string' ? JSON.parse(result.abi) : result?.abi;
        $require.Array(abi, 'Invalid ABI returned for ' + address);
        const implementation = result.implementation;
        return {
            abi,
            implementation: implementation && !$address.eq(address, implementation) ? implementation : undefined
        };
    }

    export async function source(explorer: IBlockchainExplorer, address: TAddress) {
        const meta = await explorer.getContractSource(address.toLowerCase() as TAddress);
        const contractName = meta?.SourceCode?.contractName || meta?.ContractName;
        return { contractName, sources: meta?.SourceCode?.files ?? {} };
    }

    export async function info({ explorer, platform }: IPlatformTools, address: TAddress, override?: string) {
        const { abi: items, implementation } = await abi(explorer, address, override);
        const { contractName, sources } = await source(explorer, implementation ?? address);
        const files = Object.entries(sources)
            .filter(([, file]) => file.content?.trim())
            .map(([path, file]) => ({ kind: 'source' as const, path, content: file.content, written: false }));
        return { platform, address, implementation, contractName, files, abi: items };
    }
}

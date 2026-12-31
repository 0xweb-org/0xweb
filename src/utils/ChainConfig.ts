import { Config, config } from '@dequanto/config/Config';
import type { TChain } from '@dequanto/models/TChain';

export namespace ChainConfig {
    export async function fetch(parameters?: Parameters<typeof Config.fetch>[0]) {
        const loaded = await Config.fetch(parameters);
        if (loaded?.chains != null && !Array.isArray(loaded.chains)) {
            // Config.fetch copies top-level fields into a separate object used by $config.
            loaded.chains = toArray(loaded.chains);
            config.chains = loaded.chains;
        }
        return loaded;
    }

    function toArray(chains: Record<string, TChain>): TChain[] {
        if (typeof chains !== 'object' || chains == null) {
            throw new Error('Expected chains to be an array or a map of networks.');
        }
        return Object.entries(chains).map(([key, chain]) => {
            if (!chain || typeof chain !== 'object' || Array.isArray(chain)) {
                throw new Error('Expected a network configuration for each entry in chains.');
            }
            return { ...chain, platform: chain.platform ?? key as TChain['platform'] };
        });
    }
}

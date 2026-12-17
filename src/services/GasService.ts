import type { TEth } from '@dequanto/models/TEth';
import { $require } from '@dequanto/utils/$require';
import { $promise } from '@dequanto/utils/$promise';
import { BaseService } from './BaseService';

export class GasService extends BaseService {
    async getPrice() {
        const client = $require.notNull(this.app?.chain, 'Chain not initialized').client;
        const gasData = await client.getGasPrice();
        const [block, priority] = await Promise.all([
            gasData.base == null ? $promise.caught(client.getBlock('latest')) : null,
            gasData.priority == null ? $promise.caught(client.getGasPriorityFee()) : null,
        ]);
        const base = gasData.base ?? block?.result?.baseFeePerGas ?? null;
        const tip = gasData.priority ?? priority?.result ?? null;
        return {
            chain: client.platform,
            price: gasData.price.toString(),
            base: base?.toString() ?? null,
            priority: tip?.toString() ?? null,
        };
    }

    async estimate(params: { from: string; to: string; data: string }) {
        const from = $require.Address(params.from, 'Invalid sender address');
        const to = $require.Address(params.to, 'Invalid target address');
        $require.True(typeof params.data === 'string' && /^0x([0-9a-fA-F]{2})*$/.test(params.data), 'Data must be a hex-encoded byte string');
        const data = params.data as TEth.Hex;
        const client = $require.notNull(this.app?.chain, 'Chain not initialized').client;
        const gas = await client.getGasEstimation(from, { to, data });
        return { chain: client.platform, gas: gas.toString() };
    }
}

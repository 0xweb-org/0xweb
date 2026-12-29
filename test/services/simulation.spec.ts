import { UTest } from 'atma-utest';
import { HardhatService } from '@core/services/HardhatService';
import { HardhatProvider } from '@dequanto/hardhat/HardhatProvider';
import { TxLogParser } from '@dequanto/txs/receipt/TxLogParser';
import { $promise } from '@dequanto/utils/$promise';
import { TestUtils } from '../TestUtils';

UTest.create({
    async 'simulates raw transactions, restores state and exposes POST API'() {
        const provider = new HardhatProvider();
        const client = await provider.client('hardhat');
        const forked = HardhatProvider.prototype.forked;
        const parse = TxLogParser.parseWithAbiLookup;
        const from = '0x1111111111111111111111111111111111111111';
        const to = '0x2222222222222222222222222222222222222222';
        let forks = 0;
        let forkBlock: number;
        HardhatProvider.prototype.forked = async function (params) { forks++; forkBlock = params.block as number; return client; };
        TxLogParser.parseWithAbiLookup = async () => { throw new Error('ABI unavailable'); };
        const snapshot = await client.debug.snapshot();
        try {
            // Emits a LOG0, then stops. No ABI is required for raw log fallback.
            await client.debug.setCode(to, '0x60006000a000');
            const balance = await client.getBalance(to);
            const service = new HardhatService({ chain: { client: { network: 'eth' } } } as any);
            const result = await service.simulate({ from, to, data: '0x', value: '123' });
            eq_(result.success, true);
            eq_(result.logs.length, 1);
            eq_(await client.getBalance(to), balance);
            const response = await TestUtils.api({ url: '/api/hardhat/simulate', method: 'post', body: { chain: 'eth', from, to, data: '0x', value: '123' } });
            eq_(response.success, true, response.error);
            eq_(response.logs.length, 1);
            eq_(forks, 2);
            const batch = await TestUtils.api({
                url: '/api/hardhat/simulate-batch', method: 'post',
                body: { chain: 'eth', from, batch: { calls: [{ to, data: '0x' }, { to, data: '0x' }] } }
            });
            eq_(batch.length, 2);
            eq_(batch[1].receipt.blockNumber, batch[0].receipt.blockNumber + 1);
            eq_(await client.getBalance(to), balance);
            const traced = await service.simulateBatch({ from, calls: [{ to, data: '0x' }], chain: 'hardhat', trace: true });
            eq_(traced[0].success, true, traced[0].error);
            eq_(traced[0].traces.call.to.toLowerCase(), to);
            const historical = await TestUtils.api({ url: '/api/hardhat/simulate', method: 'post', body: { chain: 'eth', from, to, data: '0x', block: 0 } });
            eq_(historical.success, true);
            eq_(forks, 5);
            eq_(forkBlock, 0);
            const concurrent = await Promise.all([
                service.simulate({ from, to, data: '0x', value: '1' }),
                service.simulate({ from, to, data: '0x', value: '2' })
            ]);
            eq_(concurrent.every(result => result.success), true);
            eq_(await client.getBalance(to), balance);
            const invalidBlock = await $promise.caught(service.simulate({ from, to, data: '0x', block: -1 }));
            notEq_(invalidBlock.error, null);
            eq_(forks, 7);
            await client.debug.setCode(to, '0x60006000fd');
            const failed = await service.simulate({ from, to, data: '0x' });
            eq_(failed.success, false);
            eq_(typeof failed.error, 'string');
            const before = forks;
            const { error } = await $promise.caught(service.simulate({ from, to, data: '0x1' }));
            notEq_(error, null);
            eq_(forks, before);
        } finally {
            HardhatProvider.prototype.forked = forked;
            TxLogParser.parseWithAbiLookup = parse;
            await client.debug.revert(snapshot);
        }
    }
});

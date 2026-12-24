import { UTest } from 'atma-utest';
import { GasService } from '@core/services/GasService';
import { $promise } from '@dequanto/utils/$promise';

const from = '0x1111111111111111111111111111111111111111';
const to = '0x2222222222222222222222222222222222222222';
UTest.create({
    async 'estimate preserves payable value and rejects invalid amounts'() {
        let calls = 0;
        const service = new GasService({ config: {}, chain: { client: {
            platform: 'test',
            async getGasEstimation(sender, tx) {
                calls++;
                eq_(tx.value, 9007199254740993n);
                return 21_000n;
            }
        } } } as any);
        await service.estimate({ from, to, data: '0x', value: '9007199254740993' });
        for (const value of ['-1', '1.5', '', (2n ** 256n).toString()]) {
            const { error } = await $promise.caught(service.estimate({ from, to, data: '0x', value }));
            notEq_(error, null);
        }
        eq_(calls, 1);
    },
    async 'estimate preserves calldata and large gas values'() {
        let calls = 0;
        const service = new GasService({ config: {}, chain: { client: {
            platform: 'test',
            async getGasEstimation(sender, tx) {
                calls++;
                eq_(sender, from);
                deepEq_(tx, { to, data: '0x1234' });
                return 9007199254740993n;
            }
        } } } as any);
        deepEq_(await service.estimate({ from, to, data: '0x1234' }), { chain: 'test', gas: '9007199254740993' });
        eq_(calls, 1);
        for (const invalid of [{ from: 'invalid' }, { to: 'invalid' }, { data: '0x1' }, { data: 'xyz' }, { data: undefined }]) {
            const { error } = await $promise.caught(service.estimate({ from, to, data: '0x', ...invalid }));
            notEq_(error, null);
        }
        eq_(calls, 1);
    },
    async 'estimate forwards node failures'() {
        const service = new GasService({ config: {}, chain: { client: {
            getGasEstimation: async () => { throw new Error('execution reverted'); }
        } } } as any);
        const { error } = await $promise.caught(service.estimate({ from, to, data: '0x' }));
        eq_(error.message, 'execution reverted');
    },
    async 'price uses supplied fees without extra RPC calls'() {
        const service = new GasService({ config: {}, chain: { client: {
            platform: 'test', getGasPrice: async () => ({ price: 5n, base: 0n, priority: 2n }),
            getBlock() { throw new Error('Unexpected block request'); },
            getGasPriorityFee() { throw new Error('Unexpected priority request'); }
        } } } as any);
        deepEq_(await service.getPrice(), { chain: 'test', price: '5', base: '0', priority: '2' });
    }
});

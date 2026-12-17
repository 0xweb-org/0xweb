import { TestUtils } from '../../TestUtils';
import { UTest } from 'atma-utest';
import { CliUtils } from '../../CliUtils';
import { TestNode } from '../../../dequanto/test/hardhat/TestNode';
import { HardhatProvider } from '@dequanto/hardhat/HardhatProvider';
import { CGas } from '@core/commands/list/CGas';
import { $promise } from '@dequanto/utils/$promise';

UTest.create({
    async $before() {
        await TestNode.start();
    },
    async 'JSON contains exact fees in wei and terminal output uses gwei'() {
        let client = new HardhatProvider().client('localhost');
        let result = await CliUtils.forkJson('gas price --chain hardhat --json');
        eq_(result.chain, 'hardhat');
        eq_(result.price, (await client.getGasPrice()).price.toString());
        eq_(result.base, (await client.getBlock('latest')).baseFeePerGas.toString());
        eq_(result.priority, (await client.getGasPriorityFee()).toString());
        let table = await CliUtils.fork('gas price --chain hardhat');
        has_(table, 'Price');
        has_(table, 'Base');
        has_(table, 'Priority');
        has_(table, 'gwei');
    },
    async 'estimate works through CLI without submitting'() {
        const client = new HardhatProvider().client('localhost');
        const [from, to] = await client.getAccounts();
        const nonce = await client.getTransactionCount(from);
        const result = await CliUtils.forkJson('gas estimate --chain hardhat --from ' + from + ' --to ' + to + ' --data 0x --json');
        deepEq_(result, { chain: 'hardhat', gas: (await client.getGasEstimation(from, { to, data: '0x' })).toString() });
        eq_(await client.getTransactionCount(from), nonce);
    },
    async 'HTTP price and estimate return structured data without submitting'() {
        const client = new HardhatProvider().client('localhost');
        const [from, to] = await client.getAccounts();
        const nonce = await client.getTransactionCount(from);
        const gas = (await client.getGasEstimation(from, { to, data: '0x' })).toString();
        deepEq_(await TestUtils.api({ url: '/api/gas/estimate', method: 'post', body: { chain: 'hardhat', from, to, data: '0x' } }), { chain: 'hardhat', gas });
        const price = await TestUtils.api('/api/gas/price?chain=hardhat');
        eq_(price.price, (await client.getGasPrice()).price.toString());
        eq_(await client.getTransactionCount(from), nonce);
        const { error } = await $promise.caught(TestUtils.api({ url: '/api/gas/estimate', method: 'post', body: { chain: 'hardhat', from, to } }));
        notEq_(error, null);
        has_(error.content?.message ?? error.message, 'data');
    },
    async 'optional fees tolerate legacy blocks and unsupported RPC methods'() {
        let client = {
            platform: 'legacy',
            getGasPrice: async () => ({ price: 9_007_199_254_740_993n }),
            getBlock: async () => ({}),
            getGasPriorityFee: async () => { throw new Error('Method not supported'); },
        };
        let app = { chain: { client } } as any;
        let result = await CGas().subcommands.find(x => x.command === 'price').process([], {}, app);
        deepEq_(result, { chain: 'legacy', price: '9007199254740993', base: null, priority: null });
        client.getBlock = async () => { throw new Error('Block unavailable'); };
        deepEq_(await CGas().subcommands.find(x => x.command === 'price').process([], {}, app), result);
        client.getGasPrice = async () => { throw new Error('Price unavailable'); };
        let { error } = await $promise.caught(CGas().subcommands.find(x => x.command === 'price').process([], {}, app));
        eq_(error.message, 'Price unavailable');
    },
});

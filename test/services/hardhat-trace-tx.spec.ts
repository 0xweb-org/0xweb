import { UTest } from 'atma-utest';
import { CHardhat } from '@core/commands/list/CHardhat';
import { HardhatService } from '@core/services/HardhatService';
import { Web3ClientFactory } from '@dequanto/clients/Web3ClientFactory';
import { $traces } from '@dequanto/utils/$traces';
import { $console } from '@core/utils/$console';
import { $promise } from '@dequanto/utils/$promise';

UTest.create({
    async 'traces mined transactions and matches trace command output'() {
        const getAsync = Web3ClientFactory.getAsync;
        const loadTransaction = $traces.loadTransaction;
        const log = $console.log;
        const hash = '0x' + 'a'.repeat(64);
        const client = { network: 'eth' } as any;
        const result = { call: { failed: false, calls: [] }, formatted: 'Decoded trace' } as $traces.TTraceResult;
        const chains = [];
        const output = [];
        let received;
        let failure: Error;
        Web3ClientFactory.getAsync = async chain => {
            chains.push(chain);
            return client;
        };
        $traces.loadTransaction = async (source, params) => {
            eq_(source, client);
            received = params;
            if (failure) {
                throw failure;
            }
            return result;
        };
        $console.log = (...args) => { output.push(args); };
        try {
            const command = CHardhat().find(x => x.command === 'hardhat').subcommands.find(x => x.command === 'trace-tx');
            eq_(command.arguments[0].required, true);
            eq_(command.params['-c, --chain'].default, 'eth');
            const app = { chain: null, isJsonOnly: () => false } as any;
            eq_(await command.process([hash], { chain: 'eth' }, app), result);
            deepEq_(received, { hash, color: false, shortAddress: false });
            deepEq_(output, [[result.formatted]]);

            app.isJsonOnly = () => true;
            eq_(await command.process([hash], { chain: 'polygon' }, app), result);
            eq_(output.length, 1);
            deepEq_(chains, ['eth', 'polygon']);

            const service = new HardhatService(app);
            for (const invalid of [undefined, '0x1234', '0x' + 'z'.repeat(64)]) {
                notEq_((await $promise.caught(service.traceTx(invalid))).error, null);
            }
            eq_(chains.length, 2);
            for (const message of ['Transaction is pending', 'Transaction tracing is unsupported', 'Historical state is unavailable']) {
                failure = new Error(message);
                eq_((await $promise.caught(service.traceTx(hash))).error, failure);
            }
            eq_(chains.length, 5);
            eq_(chains.some(chain => String(chain).startsWith('hh:')), false);
        } finally {
            Web3ClientFactory.getAsync = getAsync;
            $traces.loadTransaction = loadTransaction;
            $console.log = log;
        }
    }
});

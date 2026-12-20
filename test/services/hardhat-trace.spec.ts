import { UTest } from 'atma-utest';
import { HardhatService } from '@core/services/HardhatService';
import { Web3ClientFactory } from '@dequanto/clients/Web3ClientFactory';
import { $promise } from '@dequanto/utils/$promise';
import { $abiProvider } from '@dequanto/utils/$abiProvider';
import { $traces } from '@dequanto/utils/$traces';
import { ClientDebugMethods } from '@dequanto/clients/debug/ClientDebugMethods';

const abi = {
    type: 'function' as const,
    name: 'transfer',
    inputs: [{ name: 'to', type: 'address' }, { name: 'value', type: 'uint256' }],
    outputs: [{ name: '', type: 'bool' }],
    stateMutability: 'nonpayable' as const
};

const tx = {
    chain: 'eth',
    from: '0x1111111111111111111111111111111111111111',
    to: '0x2222222222222222222222222222222222222222',
    data: '0xa9059cbb' + '1'.repeat(40).padStart(64, '0') + (1_000_000n).toString(16).padStart(64, '0'),
    value: 123n
};

UTest.create({
    async 'traces directly or falls back only for unsupported tracing'() {
        const getAsync = Web3ClientFactory.getAsync;
        const getAbi = $abiProvider.getAbi;
        const service = new HardhatService({ chain: null } as any);
        const calls: any[] = [];
        const result = { failed: false, returnValue: '0x' + '1'.padStart(64, '0'), structLogs: [] };
        $abiProvider.getAbi = (async (address, network) => {
            eq_(address.toLowerCase(), tx.to);
            eq_(network, 'eth');
            return { name: 'Token', abi: [abi] };
        }) as typeof $abiProvider.getAbi;
        const checkDecoded = (decoded: $traces.TTraceResult) => {
            eq_(decoded.call.method, 'transfer');
            deepEq_(decoded.call.abi, abi);
            deepEq_(decoded.call.args, { to: tx.from, value: '1000000' });
            eq_(decoded.call.return, true);
            eq_(decoded.call.failed, false);
            eq_(decoded.call.input, tx.data);
            has_(decoded.formatted, 'transfer');
            eq_(decoded.formatted.includes('\u001b['), false);
            deepEq_(JSON.parse(JSON.stringify(decoded)), decoded);
        };
        let rpcError: any;
        let fallbackError: Error;
        let missingDebugConfig = false;
        Web3ClientFactory.getAsync = async (chain, options) => {
            calls.push({ chain, options });
            const fork = chain === 'hh:memory:eth';
            return {
                network: fork ? 'hardhat' : 'eth',
                getNodeURL: async () => 'https://rpc.example.test',
                debug: !fork && missingDebugConfig
                    ? new ClientDebugMethods({ platform: 'eth' } as any, undefined)
                    : { traceCall: async (data, block) => {
                    calls.push({ fork, data, block });
                    if (fork && fallbackError) {
                        throw fallbackError;
                    }
                    if (!fork && rpcError) {
                        throw rpcError;
                    }
                    return result;
                } }
            } as any;
        };
        try {
            checkDecoded(await service.trace(tx));
            eq_(calls.length, 2);
            eq_(calls[1].block, 'latest');
            eq_(calls[1].data.value, '0x7b');

            calls.length = 0;
            rpcError = Object.assign(new Error('Method not found'), { code: -32601 });
            checkDecoded(await service.trace({ ...tx, block: 0 }));
            eq_(calls[1].block, '0x0');
            eq_(calls[2].chain, 'hh:memory:eth');
            deepEq_(calls[2].options, { block: 0, url: 'https://rpc.example.test' });
            eq_(calls[3].block, 'latest');
            deepEq_(calls[3].data, calls[1].data);

            calls.length = 0;
            rpcError = new Error('RPC method for traceCall is not configured in eth');
            checkDecoded(await service.trace(tx));
            eq_(calls.length, 4);

            calls.length = 0;
            missingDebugConfig = true;
            checkDecoded(await service.trace(tx));
            eq_(calls.length, 3);
            eq_(calls[1].chain, 'hh:memory:eth');
            eq_(calls[2].fork, true);
            missingDebugConfig = false;

            for (const error of [new Error('RPC timeout'), Object.assign(new Error('Invalid params'), { code: -32602 })]) {
                calls.length = 0;
                rpcError = error;
                eq_((await $promise.caught(service.trace(tx))).error, error);
                eq_(calls.length, 2);
            }

            rpcError = Object.assign(new Error('Method not supported'), { code: -32004 });
            fallbackError = new Error('Fork unavailable');
            eq_((await $promise.caught(service.trace(tx))).error, fallbackError);
            fallbackError = null;
            checkDecoded(await service.trace(tx));

            calls.length = 0;
            notEq_((await $promise.caught(service.trace({ ...tx, block: -1 }))).error, null);
            notEq_((await $promise.caught(service.trace({ ...tx, value: -1n }))).error, null);
            eq_(calls.length, 0);
        } finally {
            Web3ClientFactory.getAsync = getAsync;
            $abiProvider.getAbi = getAbi;
        }
    }
});

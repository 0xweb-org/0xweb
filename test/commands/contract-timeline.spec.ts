import { UTest } from 'atma-utest';
import { HttpResponse } from 'atma-server';
import { App } from '@core/app/App';
import { CommandsHandler } from '@core/commands/CommandsHandler';
import { CContract } from '@core/commands/list/CContract';
import { PackageService } from '@core/services/PackageService';
import { ContractService } from '@core/services/ContractService';
import { ContractReader } from '@dequanto/contracts/ContractReader';
import { ServerService } from '@core/services/ServerService';
import { McpFactory } from '@core/services/McpFactory';
import { AccountsService } from '@core/services/AccountsService';
import { Config } from '@dequanto/config/Config';
import { $console } from '@core/utils/$console';
import { $promise } from '@dequanto/utils/$promise';

const address = '0x1111111111111111111111111111111111111111';
const signature = 'function balanceOf(address owner) view returns (uint256)';
const points = [
    { block: { number: 0, timestamp: 100 }, value: 9_007_199_254_740_993n, error: null },
    { block: { number: 10, timestamp: 200 }, value: null, error: { message: 'historical state unavailable' } }
];
const serialized = JSON.parse(JSON.stringify(points, (_key, value) => typeof value === 'bigint' ? value.toString() : value));
let requests: any[];
let original: any;
let app: App;

UTest.create({
    $before() {
        original = { timeline: ContractReader.prototype.readTimelineAsync, session: AccountsService.getSession, fetch: Config.fetch };
        ContractReader.prototype.readTimelineAsync = async function (request) {
            requests.push(request);
            return points as any;
        };
        AccountsService.getSession = async () => ({});
        Config.fetch = async () => ({}) as any;
        app = Object.assign(new App(), { env: 'api', config: {}, chain: { client: { platform: 'eth' } } });
        requests = [];
    },
    $after() {
        ContractReader.prototype.readTimelineAsync = original.timeline;
        AccountsService.getSession = original.session;
        Config.fetch = original.fetch;
    },
    async 'CLI command resolves aliases and preserves values and point errors'() {
        const resolved = await new CommandsHandler().register(CContract()).findCommand(
            ['contract', 'timeline', address, signature], { from: '0', to: '10', step: '120', arg0: address, 'timestamp-sample-every': '1', json: true }
        );
        eq_(resolved.params.interval, '120');
        eq_(resolved.params.timestampSampleEvery, 1);
        const result = await resolved.command.process(resolved.args, resolved.params, app);
        deepEq_(result, points);
        const req = requests.at(-1);
        deepEq_(req.params, [address]);
        eq_(req.filter.fromBlock, 0);
        eq_(req.filter.toBlock, 10);
        eq_(req.filter.interval, 120);
        eq_(req.filter.timestampSampleEvery, 1);
        const lines: string[] = [];
        const log = console.log;
        try {
            console.log = value => { lines.push(String(value)); };
            $console.setMode('cli', true);
            $console.json(result);
        } finally {
            $console.setMode('cli');
            console.log = log;
        }
        eq_(lines.length, 1);
        deepEq_(JSON.parse(lines[0]), serialized);
    },
    async 'storage timeline batches packed slot reads and preserves per-block errors'() {
        const resolved = await new CommandsHandler().register(CContract()).findCommand(
            ['c', 'var-timeline', 'Token', 'count'], { from: '0', to: '5', interval: '24s', json: true }
        );
        eq_(resolved.command.command, 'var-timeline');
        const batches = [];
        const client = {
            blockTimeAvg: 12_000,
            getBlocks: async numbers => numbers.map(number => ({ number, timestamp: 100 + 12 * number })),
            batch: async requests => {
                batches.push(requests);
                return requests.map((req, i) => i === 1 ? { error: new Error('archive unavailable') }
                    : '0x' + ((i + 1) * 256 + 7).toString(16).padStart(64, '0'));
            }
        };
        const service = new ContractService({ env: 'api', config: {}, chain: { client } } as any);
        (service as any).getPackage = async () => ({ address });
        (service as any).getSlots = async () => [{ slot: 2, position: 8, size: 8, type: 'uint8', name: 'count' }];
        const result = await service.varTimeline('Token', 'count', resolved.params as any);
        eq_(batches.length, 1);
        deepEq_(batches[0].map(req => req.params), ['0x0','0x2','0x4','0x5'].map(block => [address, '0x2', block]));
        eq_(batches[0][0].method, 'eth_getStorageAt');
        eq_(String(result[0].value), '1');
        eq_(result[1].value, null);
        has_(result[1].error.message, 'archive unavailable');
        eq_(String(result[3].value), '4');
        eq_(result[3].block.timestamp, 160);
        const { error } = await $promise.caught(service.varTimeline('Token', 'count', { from: 0, to: 240, interval: 1 }));
        has_(error.message, '240');
        eq_(batches.length, 1);
    },
    async 'installed contract dates and caller are forwarded'() {
        const service = new ContractService(app);
        (service as any).getPackage = async () => ({ address, platform: 'eth', name: 'Token' });
        const result = await service.timeline('Token', signature, {
            from: '2026-12-01T00:00:00Z', to: 'latest', interval: '2h', account: address, arg0: address
        } as any);
        deepEq_(result, points);
        const req = requests.at(-1);
        eq_(req.address, address);
        eq_(req.from, address);
        eq_(req.filter.fromTimestamp, Date.parse('2026-12-01T00:00:00Z') / 1_000);
        eq_(req.filter.toBlock, undefined);
        eq_(req.filter.toTimestamp, undefined);
        eq_(req.filter.interval, '2h');
        const count = requests.length;
        for (const from of [undefined, -1, 'nonsense', '2026-99-99', Number.MAX_SAFE_INTEGER + 1]) {
            const { error } = await $promise.caught(service.timeline(address, signature, { from, interval: '2h' }));
            notEq_(error, null);
        }
        const { error } = await $promise.caught(service.timeline(address, 'function write() nonpayable', { from: 0, interval: '2h' }));
        notEq_(error, null);
        eq_(requests.length, count);
    },
    async 'storage API loads generated layout, reads at block zero and batches mapping history'() {
        const getPackage = PackageService.prototype.getPackage;
        const chain = app.chain;
        try {
            const word = '0x' + '12'.padStart(64, '0');
            let requestedBlock: number;
            let batch;
            app.chain = { platform: 'eth', client: {
                platform: 'eth', blockTimeAvg: 12_000,
                getStorageAt: async (_address, slot, block) => {
                    requestedBlock = block;
                    return word;
                },
                getBlocks: async numbers => numbers.map(number => ({ number, timestamp: number * 12 })),
                batch: async requests => {
                    batch = requests;
                    return requests.map(() => word);
                }
            } } as any;
            PackageService.prototype.getPackage = async () => ({
                address, name: 'WETH', main: './dequanto/src/prebuilt/weth/WETH/WETH.ts'
            } as any);
            const server = await new ServerService(app).createServer();
            const get = async (path: string) => {
                const response = await server.execute('/api/c/' + path, 'get') as HttpResponse;
                eq_(response.statusCode, 200);
                return JSON.parse(response.content);
            };
            const list = await get('vars/WETH?chain=eth');
            eq_(list[2].name, 'decimals');
            eq_(String(await get('var/WETH/decimals?chain=eth&block=0')), '18');
            eq_(requestedBlock, 0);
            const result = await get('var-timeline/WETH/balanceOf%5B' + address + '%5D?chain=eth&from=1&to=3&interval=12');
            eq_(batch.length, 3);
            eq_(String(result[2].value), '18');
            eq_(result[2].block.number, 3);
        } finally {
            app.chain = chain;
            PackageService.prototype.getPackage = getPackage;
        }
    },
    async 'HTTP API serializes timeline results and accepts ISO bounds'() {
        const server = await new ServerService(app).createServer();
        const query = new URLSearchParams({ from: '2026-12-01T00:00:00Z', to: '2026-12-08T00:00:00Z', interval: '2h', arg0: address });
        const response = await server.execute(`/api/contract/timeline/${address}/${encodeURIComponent(signature)}?${query}`, 'get') as HttpResponse;
        eq_(response.statusCode, 200);
        deepEq_(JSON.parse(response.content), serialized);
        eq_(requests.at(-1).filter.toTimestamp, Date.parse('2026-12-08T00:00:00Z') / 1_000);
    },
    async 'MCP discovers and executes contract_timeline with ABI arguments'() {
        const mcp = new McpFactory([CContract()], app);
        const tool = mcp.getTools().find(tool => tool.name === 'contract_timeline');
        notEq_(tool, null);
        eq_(tool.inputSchema.additionalProperties, true);
        has_(tool.inputSchema.required, 'from');
        has_(tool.inputSchema.required, 'interval');
        const response = await mcp.handleRequest({
            socket: { localPort: 12345 }, method: 'POST',
            headers: { host: '127.0.0.1:12345', accept: 'application/json, text/event-stream', 'content-type': 'application/json' },
            body: { jsonrpc: '2.0', id: 1, method: 'tools/call', params: {
                name: 'contract_timeline', arguments: {
                    NameOrAddress: address, MethodOrAbi: signature, from: '0', to: '10', interval: '2h', arg0: address
                }
            } }
        } as any);
        eq_(response.statusCode, 200);
        const result = (typeof response.content === 'string' ? JSON.parse(response.content) : response.content).result;
        eq_(result.isError, undefined);
        deepEq_(result.structuredContent.result, serialized);
    }
});

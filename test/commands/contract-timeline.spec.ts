import { UTest } from 'atma-utest';
import { HttpResponse } from 'atma-server';
import { App } from '@core/app/App';
import { CommandsHandler } from '@core/commands/CommandsHandler';
import { CContract } from '@core/commands/list/CContract';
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
        Config.fetch = async () => ({ env: 'api' }) as any;
        app = Object.assign(new App(), { config: { env: 'api' }, chain: { client: { platform: 'eth' } } });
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
            $console.json(result);
        } finally {
            console.log = log;
        }
        deepEq_(JSON.parse(lines.join('')), serialized);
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

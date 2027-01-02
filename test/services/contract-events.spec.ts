import { ContractCreationResolver } from '@dequanto/contracts/ContractCreationResolver';
import { ContractEventSummary } from '@core/services/ContractEventSummary';
import { EventAbiIndex } from '@dequanto/indexer/EventAbiIndex';
import { UTest } from 'atma-utest';
import { ContractEventsService } from '@core/services/ContractEventsService';
import { ContractService } from '@core/services/ContractService';
import { App } from '@core/app/App';
import { HttpClient } from '../../src/www/clients/HttpClient';
import { ServerService } from '@core/services/ServerService';
import { createServer } from 'http';
import type { AddressInfo } from 'net';
import { middleware } from 'atma-server';
import type { TAbiItem } from '@dequanto/types/TAbi';
import { EventFragment } from '@dequanto/abi/fragments';
import { Directory } from 'atma-io';
import { mkdtempSync, readFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

let directory: string;

class TestEventsService extends ContractEventsService {
    protected cacheDirectory = directory;
}

UTest.create({
    $before() {
        directory = mkdtempSync(join(tmpdir(), '0xweb-events-')).replace(/\\/g, '/') + '/';
    },
    async $after() {
        await Directory.removeAsync(directory);
    },
    'adaptive activity intervals preserve overloads, boundaries and unknown events'() {
        const start = new Date(0).toISOString();
        for (const [seconds, interval] of [[3600, 60], [86400, 600], [604800, 3600], [2592000, 14400], [31536000, 86400], [157680000, 604800]]) {
            eq_(ContractEventSummary.create(start, new Date(seconds * 1000).toISOString()).interval, interval);
        }
        const events = new EventAbiIndex([1, 2].map(n => ({
            type: 'event', name: 'Updated', inputs: Array.from({ length: n }, () => ({ type: 'uint256' }))
        })));
        const summary = ContractEventSummary.create(start, new Date(120_000).toISOString(), '1m');
        const add = ContractEventSummary.counter(summary, events, '*');
        const [one, two] = [...events.byTopic.keys()];
        for (const blockTimestamp of [0, 59, 60, 120]) {
            add({ event: 'Updated', topic0: one, blockTimestamp } as any);
        }
        add({ event: 'Updated', topic0: two, blockTimestamp: 60 } as any);
        add({ event: '<unknown>', blockTimestamp: 10 } as any);
        eq_(summary.total, 6);
        deepEq_(summary.series.map(x => x.signature), ['Updated(uint256)', 'Updated(uint256,uint256)', '*']);
        deepEq_(summary.series.map(x => x.counts), [[2, 2], [0, 1], [1, 0]]);
    },
    async 'inclusive dates and dense block cursor have no omissions'() {
        const address = '0x1111111111111111111111111111111111111111';
        let calls = 0;
        const client = {
            network: 'test', blockTimeAvg: 10_000,
            async getBlockNumber() { return 20; },
            async getBlock(n) { return { timestamp: 1_000 + n * 10 }; },
            async getPastLogs(filter, options) {
                calls++;
                const paged = Array.from({ length: 205 }, (_, i) => ({ address, blockNumber: 10, blockTimestamp: 1_100, logIndex: i, transactionHash: '0x1', topics: ['0x1234'], data: '0xabcd' }))
                    .filter(x => x.blockNumber >= filter.fromBlock && x.blockNumber <= filter.toBlock);
                await options.onProgress({ paged, completed: true, latestBlock: filter.toBlock });
            }
        };
        const service = new TestEventsService({ config: {}, chain: { client } } as any);
        const params = { from: new Date(1_100_000).toISOString(), to: new Date(1_100_000).toISOString() };
        const first = await service.load(address, params);
        eq_(first.logs.length, 200);
        eq_(first.logs[0].logIndex, 204);
        eq_(first.logs[199].logIndex, 5);
        eq_(first.logs[0].blockTimestamp, 1_100);
        const second = await service.load(address, { ...params, cursor: first.next });
        eq_(second.logs.length, 5);
        eq_(second.logs[0].logIndex, 4);
        eq_(second.next, null);
        eq_(calls, 1);
        eq_(second.logs[0].data, '0xabcd');
        deepEq_(second.logs[0].topics, ['0x1234']);
        const empty = await service.load(address, { from: new Date(1_101_000).toISOString(), to: new Date(1_109_000).toISOString() });
        eq_(empty.logs.length, 0);
        eq_(empty.next, null);
        const query = { ...params, abi: [] };
        const all = await service.loadParsed(address, query);
        eq_(all.logs.length, 205);
        eq_(all.next, null);
        const limited = await service.loadParsed(address, { ...query, max: { logs: 17, blocks: 1_000 } });
        eq_(limited.logs.length, 17);
        const rest = await service.loadParsed(address, { ...query, max: { logs: 200 }, cursor: limited.next });
        eq_(rest.logs.length, 188);
        eq_(rest.next, null);
        deepEq_([...limited.logs, ...rest.logs].map(x => x.logIndex), all.logs.map(x => x.logIndex));
        for (const max of [{ logs: 0 }, { blocks: -1 }, { logs: 1.5 }]) {
            const error = await service.loadParsed(address, { ...query, max }).catch(e => e);
            eq_(error.message.includes('positive integer'), true);
        }
    },
    async 'full history delegates the whole range to one indexer stream and reuses the cache'() {
        const address = '0x7777777777777777777777777777777777777777';
        const ranges = [];
        const timestampRequests: number[][] = [];
        const client = {
            network: 'test', blockTimeAvg: 1_000,
            async getBlockNumber() { return 1_010; },
            async getBlock(n) { return { timestamp: n }; },
            async getBlocks(numbers) {
                timestampRequests.push(numbers);
                return numbers.map(timestamp => ({ timestamp }));
            },
            async getPastLogs(filter, options) {
                ranges.push([filter.fromBlock, filter.toBlock]);
                const paged = Array.from({ length: 202 }, (_, i) => ({
                    address, blockNumber: i === 201 ? 1_001 : i + 1, logIndex: 0,
                    transactionHash: '0x' + String(i).padStart(64, '0'), topics: ['0x' + '1'.repeat(64)], data: '0x'
                }));
                if (filter.fromBlock === 1_002) {
                    const extra = [{ ...paged[0], blockNumber: 1_002 }];
                    await options.onProgress({ paged: extra, completed: true, latestBlock: filter.toBlock });
                    return extra;
                }
                await options.onProgress({ paged: paged.slice(0, 201), completed: false, latestBlock: 800 });
                await options.onProgress({ paged: paged.slice(201), completed: true, latestBlock: filter.toBlock });
                return paged;
            }
        };
        const service = new TestEventsService({ config: {}, chain: { client } } as any);
        const query = { abi: [], from: new Date(1_000).toISOString(), to: new Date(1_001_000).toISOString() };
        for (const cached of [0, 202]) {
            let loaded = 0;
            const logs = [];
            let completed = false;
            for await (const chunk of service.loadParsedStream(address, query)) {
                if (chunk.type === 'completed') {
                    completed = true;
                    eq_(chunk.totalEvents, 202);
                    eq_(chunk.cached, cached);
                    eq_(chunk.fetched, 202 - cached);
                    continue;
                }
                eq_(chunk.blocks.total, 1_001);
                if (chunk.logs.length === 200) {
                    eq_(chunk.blocks.loaded, 200);
                }
                eq_(chunk.blocks.loaded >= loaded && chunk.logs.length <= 200, true);
                loaded = chunk.blocks.loaded;
                logs.push(...chunk.logs);
            }
            eq_(completed, true);
            eq_(loaded, 1_001);
            eq_(logs.length, 202);
            eq_(logs.every(log => log.blockTimestamp === log.blockNumber), true);
        }
        deepEq_(ranges, [[1, 1_001]]);
        // Only dequanto's sampled fallback on the initial RPC read. Cached logs already carry timestamps.
        eq_(timestampRequests.length, 2);
        eq_(timestampRequests[0].length, 11);
        deepEq_(timestampRequests[1], [1_001]);
        const all = await service.loadParsed(address, query);
        eq_(all.logs.length, 202);
        eq_(all.next, null);
        deepEq_(all.scanned, { fromBlock: 1, toBlock: 1_001 });
        const first = await service.loadParsed(address, { ...query, max: { logs: 201 } });
        eq_(first.logs.length, 201);
        deepEq_(first.scanned, { fromBlock: 2, toBlock: 1_001 });
        const second = await service.loadParsed(address, { ...query, max: { logs: 201 }, cursor: first.next });
        eq_(second.next, null);
        deepEq_([...first.logs, ...second.logs].map(x => x.blockNumber), all.logs.map(x => x.blockNumber));
        const output = directory + 'all.json';
        await service.exportParsed(address, { ...query, output });
        const saved = JSON.parse(readFileSync(output, 'utf8'));
        eq_(saved.length, 202);
        eq_(saved[201].block.number, 1_001);
        eq_(saved[0].log.data, '0x');
        eq_(timestampRequests.length, 2);

        const extended = { ...query, to: new Date(1_005_000).toISOString() };
        let previous = 0;
        let completions = 0;
        for await (const chunk of service.loadParsedStream(address, extended)) {
            if (chunk.type === 'completed') {
                completions++;
                eq_(chunk.totalEvents, 203);
                eq_(chunk.cached, 202);
                eq_(chunk.fetched, 1);
            } else {
                eq_(chunk.blocks.total, 1_005);
                eq_(chunk.blocks.loaded >= previous, true);
                previous = chunk.blocks.loaded;
            }
        }
        eq_(previous, 1_005);
        eq_(completions, 1);
        deepEq_(ranges, [[1, 1_001], [1_002, 1_005]]);
    },
    async 'stream errors propagate and cached chunks stay isolated by topic'() {
        const address = '0x2222222222222222222222222222222222222222';
        const topics = ['0x' + 'ab'.repeat(32), null, '0x' + 'cd'.repeat(32)];
        const calls = [];
        const client = {
            network: 'test', blockTimeAvg: 1_000,
            async getBlockNumber() { return 12; },
            async getBlock(n) { return { timestamp: n }; },
            async getPastLogs(filter, options) {
                calls.push(filter.topics);
                if (calls.length === 1) {
                    throw new Error('RPC unavailable');
                }
                for (const n of [11, 12]) {
                    const log = {
                        address, blockNumber: n, blockTimestamp: n, blockHash: '0x' + n, transactionHash: '0xff',
                        logIndex: 0, topics: [filter.topics[0] ?? '0x00'], data: '0x'
                    };
                    await options.onProgress({ paged: [log], latestBlock: n, completed: n === 12 });
                }
            }
        };
        const service = new TestEventsService({ config: {}, chain: { client } } as any);
        const params = { from: new Date(11_000).toISOString(), to: new Date(12_000).toISOString() };
        const filtered = { ...params, topics: JSON.stringify(topics) };
        const error = await service.load(address, filtered).catch(err => err.message);
        eq_(error, 'RPC unavailable');
        const first = await service.load(address, filtered);
        deepEq_(first.logs.map(x => x.blockNumber), [12, 11]);
        const unfiltered = await service.load(address, params);
        eq_(unfiltered.logs[0].topics[0], '0x00');
        const cached = await service.load(address, filtered);
        deepEq_(cached.logs, first.logs);
        deepEq_(calls, [topics, topics, []]);
    },
    async 'parsed history caches by ABI and resolves omitted ABI'() {
        const address = '0x3333333333333333333333333333333333333333';
        const abi: TAbiItem[] = [{
            type: 'event', name: 'Transfer', inputs: [
                { name: 'from', type: 'address', indexed: true },
                { name: 'to', type: 'address', indexed: true },
                { name: 'value', type: 'uint256', indexed: false }
            ]
        }];
        const value = 2n ** 100n;
        const log = {
            address, blockNumber: 1, blockTimestamp: 1, blockHash: '0x01', transactionHash: '0xff', logIndex: 2,
            topics: [
                '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef',
                '0x' + '1'.repeat(40).padStart(64, '0'), '0x' + '2'.repeat(40).padStart(64, '0')
            ],
            data: '0x' + value.toString(16).padStart(64, '0')
        };
        let calls = 0;
        const client = {
            network: 'test', blockTimeAvg: 1_000,
            async getBlockNumber() { return 1; },
            async getBlock(n) { return { timestamp: n }; },
            async getPastLogs(filter, options) {
                calls++;
                await options.onProgress({ paged: [log], latestBlock: 1, completed: true });
            }
        };
        const service = new TestEventsService({ config: {}, chain: { client } } as any);
        const params = { from: new Date(0).toISOString(), to: new Date(1_000).toISOString() };
        const original = ContractService.prototype.abi;
        let lookups = 0;
        try {
            ContractService.prototype.abi = async target => {
                eq_(target, address);
                lookups++;
                return { pkg: null, abi: [{ type: 'function', name: 'test', inputs: [] }, ...abi] };
            };
            const page = await service.loadParsed(address, { ...params, abi });
            const item = page.logs[0];
            eq_(item.event, 'Transfer');
            eq_(item.topic0, log.topics[0]);
            eq_(item.blockTimestamp, 1);
            eq_('timestamp' in item, false);
            eq_(item.arguments[2].value, value);
            eq_(item.params.value, value);
            eq_(item.log, null);
            const output = directory + 'transfer.csv';
            await service.exportParsed(address, { ...params, abi, output });
            const [header, row] = readFileSync(output, 'utf8').trim().split('\n');
            eq_(header, 'Block,Date,Tx,Event,from,to,value');
            eq_(row.split(',')[1], '1970-01-01T00:00:01.000Z');
            eq_(row.split(',')[6], value.toString());
            const json = await service.exportParsed(address, { ...params, abi, format: 'json' });
            eq_(json[0].block.date, '1970-01-01T00:00:01.000Z');
            eq_(json[0].params.value, value.toString());
            const unknown = await service.loadParsed(address, { ...params, abi: '[]' });
            eq_(unknown.logs[0].event, '<unknown>');
            eq_(unknown.logs[0].arguments, null);
            deepEq_(unknown.logs[0].log, log);
            eq_(lookups, 0);
            const resolved = await service.loadParsed(address, params);
            eq_(resolved.logs[0].event, 'Transfer');
            eq_(lookups, 1);
            eq_(resolved.logs[0].arguments[2].value, value);
            eq_(calls, 2);
        } finally {
            ContractService.prototype.abi = original;
        }
        const startup = new App();
        startup.chain = { platform: 'bsc', client: { platform: 'bsc' } } as any;
        const app = await new ServerService(startup).createServer();
        app.processor({ middleware: [middleware.bodyJson()] });
        const server = createServer((req, res) => app.process(req, res));
        const load = ContractEventsService.prototype.load;
        const loadParsed = ContractEventsService.prototype.loadParsed;
        const summary = ContractEventsService.prototype.summary;
        const loadStream = ContractEventsService.prototype.loadParsedStream;
        const getInfo = ContractCreationResolver.prototype.getInfo;
        const parsedChains: string[] = [];
        try {
            ContractEventsService.prototype.load = function (target, query) {
                eq_(this.app.chain.client.platform, 'eth');
                return load.call(service, target, query);
            };
            ContractEventsService.prototype.loadParsed = function (target, query) {
                parsedChains.push(this.app.chain.client.platform);
                return loadParsed.call(service, target, query);
            };
            await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
            const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/c`;
            const query = new URLSearchParams({ ...params, chain: 'eth' });
            ContractEventsService.prototype.loadParsedStream = loadStream.bind(service);
            const http = new HttpClient(base);
            const streamOptions = { url: '/events-parsed/' + address, params: { ...params, chain: 'eth' }, body: { abi, stream: true } };
            ContractEventsService.prototype.summary = summary.bind(service);
            const summaryOptions = { ...streamOptions, url: '/events-summary/' + address };
            const records = [];
            for await (const chunk of http.postStream<any>(summaryOptions)) {
                eq_('logs' in chunk, false);
                records.push(chunk);
            }
            eq_(records[0].type, 'progress');
            eq_(records[0].summary.total, 0);
            const end = records[records.length - 1];
            eq_(end.type, 'completed');
            eq_(end.summary.total, 1);
            eq_(end.summary.series[0].signature, 'Transfer(address,address,uint256)');
            deepEq_(end.summary.series[0].counts, [1]);
            const filtered = await http.post<any>({ ...summaryOptions, body: {
                abi, event: 'Transfer(address,address,uint256)', values: { 2: '44' }
            } });
            eq_(filtered.total, 0);
            const chunks = [];
            for await (const chunk of http.postStream<any>(streamOptions)) {
                chunks.push(chunk);
            }
            eq_(chunks[0].blocks.loaded, 0);
            eq_(chunks[1].logs[0].arguments[2].value, value.toString());
            eq_(chunks[1].cached, 1);
            eq_(chunks[1].logs[0].blockTimestamp, 1);
            eq_(chunks[2].type, 'completed');
            eq_(chunks[2].totalEvents, 1);
            const getBlock = client.getBlock;
            client.getBlock = async () => {
                throw new Error('Block streams must skip date resolution');
            };
            try {
                const history = [];
                for await (const chunk of http.postStream<any>({
                    ...streamOptions,
                    params: {
                        chain: 'eth',
                        from: '0'
                    },
                    body: {
                        ...streamOptions.body,
                        event: ['Transfer(address,address,uint256)']
                    }
                })) {
                    history.push(chunk);
                }
                deepEq_(history[0].blocks, { loaded: 2, total: 2 });
                eq_(history[0].logs[0].blockNumber, 1);
                eq_(history.at(-1).totalEvents, 1);
            } finally {
                client.getBlock = getBlock;
            }
            let stopped: () => void;
            const closed = new Promise<void>(resolve => stopped = resolve);
            ContractEventsService.prototype.loadParsedStream = async function* (target, query, signal) {
                try {
                    yield chunks[0];
                    await new Promise(resolve => signal.addEventListener('abort', resolve, { once: true }));
                } finally {
                    stopped();
                }
            };
            const controller = new AbortController();
            for await (const chunk of http.postStream<any>({ ...streamOptions, signal: controller.signal })) {
                eq_(chunk.type, 'progress');
                controller.abort();
                break;
            }
            await closed;
            ContractEventsService.prototype.loadParsedStream = async function* () {
                yield chunks[0];
                throw new Error('RPC stream interrupted');
            };
            let message = '';
            try {
                for await (const chunk of http.postStream<any>(streamOptions)) {
                    eq_(chunk.type, 'progress');
                }
            } catch (error) {
                message = error.message;
            }
            eq_(message, 'RPC stream interrupted');
            const deployment = { block: 1, timestamp: 123, tx: '0x' + '1'.repeat(64) };
            ContractCreationResolver.prototype.getInfo = async function (target) {
                eq_(target, address);
                eq_(this.client.platform, 'eth');
                return deployment;
            };
            const created = await fetch(`${base}/creation/${address}?chain=eth`);
            eq_(created.status, 200);
            deepEq_(await created.json(), deployment);
            const raw = await fetch(`${base}/events/${address}?${query}`);
            eq_(raw.status, 200);
            eq_((await raw.json()).logs[0].data, log.data);
            const response = await fetch(`${base}/events-parsed/${address}?${query}`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ abi, max: { logs: 1, blocks: 5 }, event: 'Transfer(address,address,uint256)', params: { from: '0x' + '1'.repeat(40) } })
            });
            eq_(response.status, 200);
            const parsed = (await response.json()).logs[0];
            eq_(parsed.arguments[2].value, value.toString());
            eq_(parsed.topic0, log.topics[0]);
            eq_(parsed.blockTimestamp, 1);
            eq_('timestamp' in parsed, false);
            const fallback = await fetch(`${base}/events-parsed/${address}?${new URLSearchParams(params)}`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ abi })
            });
            eq_(fallback.status, 200);
            deepEq_(parsedChains, ['eth', 'bsc']);
            eq_(startup.chain.client.platform, 'bsc');
        } finally {
            ContractCreationResolver.prototype.getInfo = getInfo;
            ContractEventsService.prototype.load = load;
            ContractEventsService.prototype.loadParsed = loadParsed;
            ContractEventsService.prototype.summary = summary;
            ContractEventsService.prototype.loadParsedStream = loadStream;
            await new Promise<void>(resolve => server.close(() => resolve()));
        }
    },
    async 'parsed filters select the exact Updated overload and preserve cached arguments'() {
        const address = '0x4444444444444444444444444444444444444444';
        const account = '0x' + '1'.repeat(40);
        const abi: TAbiItem[] = [1, 2].map(count => ({
            type: 'event', name: 'Updated', inputs: [
                { name: 'account', type: 'address', indexed: true },
                ...Array.from({ length: count }, (_, i) => ({ name: 'value' + i, type: 'uint256' }))
            ]
        }));
        const topics = abi.map(item => EventFragment.from(item).topicHash);
        const calls = [];
        const client = {
            network: 'test', blockTimeAvg: 1_000,
            async getBlockNumber() { return 1; },
            async getBlock(n) { return { timestamp: n }; },
            async getPastLogs(filter, options) {
                calls.push(filter.topics);
                const index = topics.indexOf(filter.topics[0]);
                const log = {
                    address, blockNumber: 1, blockTimestamp: 1, logIndex: index, transactionHash: '0x01',
                    topics: [topics[index], '0x' + account.slice(2).padStart(64, '0')],
                    data: '0x' + '2a'.padStart(64, '0').repeat(index + 1)
                };
                await options.onProgress({ paged: [log], latestBlock: 1, completed: true });
            }
        };
        const service = new TestEventsService({ config: {}, chain: { client } } as any);
        const signatures = ['Updated(address,uint256)', 'Updated(address,uint256,uint256)'];
        for (const i of [0, 1, 0, 1]) {
            const page = await service.loadParsed(address, {
                from: new Date(1_000).toISOString(), to: new Date(1_000).toISOString(),
                event: signatures[i], abi, params: { account }
            });
            eq_(page.logs.length, 1);
            eq_(page.logs[0].topic0, topics[i]);
            eq_(page.logs[0].arguments.length, i + 2);
            eq_(page.logs[0].arguments[i + 1].value, 42n);
        }
        deepEq_(calls, topics.map(topic => [topic, account]));
    },
    async 'empty windows advance cursor and malformed requests never query logs'() {
        let calls = 0;
        const service = new TestEventsService({ config: {}, chain: { client: {
            network: 'test', blockTimeAvg: 1_000,
            async getBlockNumber() { return 3_000; },
            async getBlock(n) { return { timestamp: n }; },
            async getPastLogs(filter, options) {
                calls++;
                await options.onProgress({ paged: [], completed: true, latestBlock: filter.toBlock });
            }
        } } } as any);
        const address = '0x1111111111111111111111111111111111111111';
        const params = { from: new Date(0).toISOString(), to: new Date(3_000_000).toISOString() };
        const page = await service.load(address, params);
        deepEq_(page.scanned, { fromBlock: 2_001, toBlock: 3_000 });
        eq_(JSON.parse(page.next).block, 2_000);
        await service.load(address, params);
        for (const invalid of [{ from: 'invalid' }, { topics: '["0x00"]' }, { cursor: '{"block":-1}' }]) {
            let failed = false;
            try { await service.load(address, { ...params, ...invalid }); } catch { failed = true; }
            eq_(failed, true);
        }
        eq_(calls, 1);
        const parsedAddress = '0x9999999999999999999999999999999999999999';
        const query = { ...params, abi: [], max: { logs: 200, blocks: 1_000 } };
        const empty = await service.loadParsed(parsedAddress, query);
        eq_(empty.logs.length, 0);
        deepEq_(empty.scanned, { fromBlock: 2_001, toBlock: 3_000 });
        eq_(JSON.parse(empty.next).block, 2_000);
        eq_(calls, 2);
        const older = await service.loadParsed(parsedAddress, { ...query, cursor: empty.next });
        deepEq_(older.scanned, { fromBlock: 1_001, toBlock: 2_000 });
        eq_(JSON.parse(older.next).block, 1_000);
        eq_(calls, 3);
        const wider = await service.loadParsed(parsedAddress, { ...query, max: { block: 1_500 } });
        deepEq_(wider.scanned, { fromBlock: 1_501, toBlock: 3_000 });
        eq_(JSON.parse(wider.next).block, 1_500);
        const sparse = await service.loadParsed(parsedAddress, { ...query, max: { logs: 10 } });
        deepEq_(sparse.scanned, { fromBlock: 0, toBlock: 3_000 });
        eq_(sparse.next, null);
    }
});

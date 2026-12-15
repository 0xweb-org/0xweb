import { UTest } from 'atma-utest';
import { mkdtempSync } from 'fs';
import { Directory } from 'atma-io';
import { tmpdir } from 'os';
import { join } from 'path';
import { createServer, Server } from 'http';
import { AddressInfo } from 'net';
import { middleware } from 'atma-server';
import { IntentsAgent } from '@dequanto/txs/agents/IntentsAgent';
import { TxWriterAccountAgents } from '@dequanto/txs/agents/TxWriterAccountAgents';
import { IntentsService } from '@core/services/IntentsService';
import { ServerService } from '@core/services/ServerService';
import { App } from '@core/app/App';
import { CIntents } from '@core/commands/list/CIntents';
import { CIntent } from '@core/commands/list/CIntent';
import { CommandsHandler } from '@core/commands/CommandsHandler';
import { $console } from '@core/utils/$console';
import { $promise } from '@dequanto/utils/$promise';
import { WebIntentHandler } from '@core/tx/WebIntentHandler';
import { $os } from '@core/utils/$os';
import { AccountsService } from '@core/services/AccountsService';
import { CAccounts } from '@core/commands/list/CAccounts';

const agent = TxWriterAccountAgents.get({ type: 'intent' }) as IntentsAgent;
const original = { intents: agent.storeIntents, receipts: agent.storeReceipts, json: $console.isJsonOnly() };
const hash = `0x${'ab'.repeat(32)}` as const;
const receipt = { transactionHash: hash, blockNumber: '0x10', status: '0x1', gasUsed: '0x5208' };
let directory: string;
let http: Server;
let endpoint: string;

async function rpc(method: string, params = {}) {
    const response = await fetch(`${endpoint}/mcp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params })
    });
    eq_(response.status, 200);
    return (await response.json()).result;
}

UTest.create({
    async $before() {
        directory = mkdtempSync(join(tmpdir(), '0xweb-intents-'));
        agent.setPaths({ intents: join(directory, 'intents.json'), receipts: join(directory, 'receipts.json') });
        $console.setJsonOnly(true);
        const app = await new ServerService(new App()).createServer();
        app.processor({ middleware: [middleware.bodyJson()] });
        http = createServer((req, res) => app.process(req, res));
        await new Promise<void>(resolve => http.listen(0, '127.0.0.1', resolve));
        endpoint = `http://127.0.0.1:${(http.address() as AddressInfo).port}`;
    },
    async $after() {
        if (http) await new Promise<void>((resolve, reject) => http.close(error => error ? reject(error) : resolve()));
        agent.storeIntents = original.intents;
        agent.storeReceipts = original.receipts;
        $console.setJsonOnly(original.json);
        if (directory) await Directory.removeAsync(directory.replace(/\\/g, '/') + '/');
    },
    async 'CLI parses receipt JSON and updates one entry through both submission stages'() {
        const intent = { key: 'cli', tx: { value: '0x1' } };
        await agent.storeIntents.upsert(intent);
        const commands = new CommandsHandler().register([CIntents(), CIntent()]);
        const execute = async (subcommand: string, input = {}) => {
            const argv = subcommand === 'list' ? ['intents', 'list'] : ['intent', 'cli', subcommand];
            const { command, args, params } = await commands.findCommand(argv, input);
            return command.process(args, params);
        };
        deepEq_(await execute('list'), [intent]);
        deepEq_(await execute('view'), intent);
        deepEq_(await execute('submit', { key: 'cli', transactionHash: hash }), { key: 'cli' });
        eq_((await new IntentsService().getIntents()).length, 0);
        const missing = await $promise.caught(execute('view'));
        has_(missing.error.message, 'Intent not found: cli');
        await execute('submit', { key: 'cli', receipt: JSON.stringify(receipt) });
        // A retry after finalization must preserve the receipt and avoid duplicate rows.
        await execute('submit', { key: 'cli', transactionHash: hash });
        agent.storeReceipts.cleanCache();
        deepEq_(await agent.storeReceipts.getAll(), [{ key: 'cli', transactionHash: hash, receipt }]);
        deepEq_(await new IntentsService().getIntents(), []);
        const invalid = await $promise.caught(execute('submit', { key: 'cli', receipt: '{' }));
        has_(invalid.error.message, 'valid JSON');
    },
    async 'HTTP and MCP expose list and submit with object receipts'() {
        await agent.storeIntents.upsert({ key: 'api', tx: { value: '0x2' } });
        const list = await (await fetch(`${endpoint}/api/intents/list`)).json();
        eq_(list[0].key, 'api');
        const lookup = await fetch(`${endpoint}/api/intent/api/view`);
        eq_(lookup.status, 200);
        deepEq_(await lookup.json(), list[0]);
        const found = await rpc('tools/call', { name: 'intent_view', arguments: { key: 'api' } });
        eq_(found.isError, undefined);
        deepEq_(found.structuredContent, list[0]);
        const missing = await rpc('tools/call', { name: 'intent_view', arguments: { key: 'missing' } });
        eq_(missing.isError, true);
        has_(missing.content[0].text, 'Intent not found: missing');
        const missingHttp = await fetch(`${endpoint}/api/intent/missing/view`);
        eq_(missingHttp.ok, false);
        has_(await missingHttp.text(), 'Intent not found: missing');
        const noKey = await fetch(`${endpoint}/api/intent/view`);
        eq_(noKey.ok, false);
        await noKey.text();
        const response = await fetch(`${endpoint}/api/intent/api/submit`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ transactionHash: hash })
        });
        eq_(response.status, 200);
        deepEq_(await response.json(), { key: 'api' });
        const { tools } = await rpc('tools/list');
        const schema = tools.find(x => x.name === 'intent_submit').inputSchema;
        deepEq_(tools.find(x => x.name === 'intent_view').inputSchema.required, ['key']);
        eq_(schema.properties.receipt.type, 'object');
        const listed = await rpc('tools/call', { name: 'intents_list', arguments: {} });
        deepEq_(listed.structuredContent.result, []);
        const submitted = await rpc('tools/call', { name: 'intent_submit', arguments: { key: 'api', receipt } });
        eq_(submitted.isError, undefined);
        deepEq_(submitted.structuredContent, { key: 'api' });
        const invalid = await rpc('tools/call', { name: 'intent_submit', arguments: { key: 'api', receipt: [] } });
        eq_(invalid.isError, true);
        const doc = await (await fetch(`${endpoint}/api/discovery`)).json();
        eq_(doc.paths['/intent/{key}/submit'].post.requestBody.content['application/json'].schema.properties.receipt.type, 'object');
        eq_(doc.paths['/intent/{key}/view'].get.parameters[0].name, 'key');
    },
    async 'remove works through CLI, HTTP and MCP without removing receipts'() {
        const commands = new CommandsHandler().register(CIntent());
        for (const key of ['remove-cli', 'remove-api', 'remove-mcp', 'untouched']) {
            await agent.storeIntents.upsert({ key, tx: {} });
        }
        await agent.storeReceipts.upsert({ key: 'remove-cli', transactionHash: hash });
        const { command, args, params } = await commands.findCommand(['intent', 'remove-cli', 'remove'], {});
        deepEq_(await command.process(args, params), { key: 'remove-cli' });
        const response = await fetch(`${endpoint}/api/intent/remove-api/remove`, { method: 'POST' });
        eq_(response.status, 200);
        deepEq_(await response.json(), { key: 'remove-api' });
        const result = await rpc('tools/call', { name: 'intent_remove', arguments: { key: 'remove-mcp' } });
        eq_(result.isError, undefined);
        deepEq_(result.structuredContent, { key: 'remove-mcp' });
        deepEq_((await new IntentsService().getIntents()).map(x => x.key), ['untouched']);
        agent.storeReceipts.cleanCache();
        eq_((await agent.storeReceipts.getSingle('remove-cli')).transactionHash, hash);
        await agent.remove('untouched');
        const noKey = await rpc('tools/call', { name: 'intent_view', arguments: {} });
        eq_(noKey.isError, true);
        const invalid = await commands.findCommand(['intent', 'key', 'invalid'], {});
        const failure = await $promise.caught(invalid.command.process(invalid.args, invalid.params));
        has_(failure.error.message, 'Usage:');
    },
    async 'intent accounts need neither an operator nor a private key'() {
        const originalAdd = AccountsService.prototype.add;
        let saved: any;
        AccountsService.prototype.add = async account => { saved = account; return [account]; };
        try {
            const add = CAccounts().subcommands.find(x => x.command === 'add');
            has_(add.params['-t, --type'].oneOf, 'intent');
            await add.process([], { type: 'intent', name: 'browser', address: `0x${'12'.repeat(20)}` }, new App());
            eq_(saved.type, 'intent');
            eq_(saved.operator, undefined);
            eq_(saved.key, undefined);
        } finally {
            AccountsService.prototype.add = originalAdd;
        }
    },
    async 'browser hook waits for intent creation before ensuring the server'() {
        const saved = { onIntentCreated: agent.onIntentCreated, ensure: ServerService.prototype.ensure, open: $os.open };
        let callback: Parameters<IntentsAgent['onIntentCreated']>[0];
        let ensured = 0;
        let opened: string;
        agent.onIntentCreated = handler => { callback = handler; return () => {}; };
        ServerService.prototype.ensure = async () => { ensured++; return { launched: true, port: 4321 }; };
        $os.open = async url => { opened = url; };
        try {
            new WebIntentHandler(new App()).listen();
            eq_(ensured, 0);
            await callback({ key: 'test/key', tx: {} });
            eq_(ensured, 1);
            eq_(opened, 'http://127.0.0.1:4321/intent/test%2Fkey');
        } finally {
            agent.onIntentCreated = saved.onIntentCreated;
            ServerService.prototype.ensure = saved.ensure;
            $os.open = saved.open;
        }
    },
    async 'agent rejects submissions without a key or transaction result'() {
        const service = new IntentsService();
        const before = JSON.stringify(await agent.storeReceipts.getAll());
        for (const input of [
            { key: 'cli' },
            { transactionHash: hash }
        ]) {
            const result = await $promise.caught(service.submitIntent(input as any));
            notEq_(result.error, null);
        }
        agent.storeReceipts.cleanCache();
        eq_(JSON.stringify(await agent.storeReceipts.getAll()), before);
    }
});

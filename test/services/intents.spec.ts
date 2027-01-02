import { ActionResolver } from '../../src/www/services/ActionResolver';
import { IntentData } from '@core/models/IntentData';
import type { TEth } from '@dequanto/models/TEth';
import { SafeServiceTransport } from '@dequanto/safe/transport/SafeServiceTransport';
import { EventFragment } from '@dequanto/abi/fragments';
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
        const normalized = { ...intent, type: 'tx', parentIntent: null };
        deepEq_(await execute('list'), [normalized]);
        deepEq_(await execute('view'), normalized);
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
            await callback({ key: 'test/key', type: 'tx', parentIntent: null, tx: {} });
            eq_(ensured, 1);
            eq_(opened, 'http://127.0.0.1:4321/intent/test%2Fkey');
        } finally {
            agent.onIntentCreated = saved.onIntentCreated;
            ServerService.prototype.ensure = saved.ensure;
            $os.open = saved.open;
        }
    },
    async 'explicit EOA override for a pending single Safe intent'() {
        const address = '0x1111111111111111111111111111111111111111';
        const wallet = '0x2222222222222222222222222222222222222222';
        const { key } = await agent.save({ chainId: 1 }, [], { type: 'safe', address });
        const post = (body: object) => fetch(endpoint + '/api/intent/' + key + '/submit', {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
        });
        eq_((await post({ transactionHash: hash })).ok, false);
        eq_((await post({ directSender: wallet, receipt: { ...receipt, from: address } })).ok, false);
        eq_((await post({ directSender: wallet, transactionHash: hash })).ok, true);
        eq_((await post({ directSender: wallet, receipt: { ...receipt, from: wallet } })).ok, true);
    },
    async 'save persists sender settings without replacing the transaction'() {
        const from = '0x1111111111111111111111111111111111111111';
        const item = await agent.save({ from, to: from, chainId: 1, data: '0x1234' });
        const draft = { sender: { type: 'safe', name: 'Safe', address: from }, delay: '', salt: '', predecessor: '' };
        const post = (intent, previous?) => fetch(endpoint + '/api/intent/' + item.key + '/save', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ intent, previous })
        });
        const model = (await (await fetch(endpoint + '/api/intents/list')).json()).find(x => x.key === item.key);
        const saved = await post({ ...model, draft });
        if (!saved.ok) {
            throw new Error(await saved.text());
        }
        deepEq_((await saved.json()).draft, draft);
        eq_((await post(model)).ok, false);
        eq_((await post({ ...model, tx: { ...model.tx, data: '0xbeef' } }, draft)).ok, false);
        eq_((await post(model, draft)).ok, true);
        const reset = await new IntentsService().getIntent(item.key);
        eq_('draft' in reset, false);
        deepEq_((reset as typeof item).tx, item.tx);
    },
    async 'edit arguments validates and persists only the selected pending call'() {
        const from = '0x1111111111111111111111111111111111111111';
        const data: `0x${string}` = `0x095ea7b3${'1'.repeat(40).padStart(64, '0')}${'1'.padStart(64, '0')}`;
        const first = await agent.save({ from, to: from, chainId: 1, data }, [{
            type: 'function', name: 'approve', inputs: [{ type: 'address' }, { type: 'uint256' }]
        }]);
        const post = (callKey: string, originalData: string, values: string[]) => fetch(endpoint + '/api/intent/' + first.key + '/edit', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ edit: { callKey, originalData, values } })
        });
        eq_((await post(first.key, data, ['bad', '2'])).ok, false);
        eq_((await post(first.key, data, [from, '2'])).ok, true);
        eq_((await post(first.key, data, [from, '3'])).ok, false);
        const service = new IntentsService();
        const group = await service.appendCall(first.key, { chainId: 1, to: from, data, value: '0', abi: 'function approve(address,uint256)' });
        eq_((await post(group.intents[1].key, data, [from, '3'])).ok, true);
        const saved = await service.getIntent(first.key);
        if (saved.type !== 'group') {
            throw new Error('Expected group');
        }
        eq_(saved.intents[0].tx.data, data.slice(0, -1) + '2');
        eq_(saved.intents[1].tx.data, data.slice(0, -1) + '3');
    },
    async 'sender-dependent reads wait for a selection and refresh on change'() {
        const owners = [];
        const prepared = await ActionResolver.prepare({
            id: 'test', name: 'Test', description: '', requires: [],
            transactions: [{
                abi: 'function redeem(uint256 shares)', to: '$contract',
                args: {
                    shares: {
                        abi: 'function balanceOf(address owner) view returns (uint256)',
                        to: '$contract', args: { owner: '$msg.sender' }
                    }
                }
            }]
        }, '0x' + '1'.repeat(40), 1, async (to, abi, args) => {
            owners.push(args[0]);
            return '10';
        });
        eq_(prepared.needsSender, true);
        eq_((await prepared.preview()).calls[0].data, null);
        eq_(owners.length, 0);
        const accounts = ['0x' + '2'.repeat(40), '0x' + '3'.repeat(40)];
        for (const address of accounts) {
            await prepared.preview(address);
        }
        deepEq_(owners, accounts);
    },
    async 'ERC7540 requests, claims and operators use the sender and keep request IDs out of calldata'() {
        const groups = await (await fetch(endpoint + '/api/actions')).json();
        const actions = groups.find(group => group.id === 'erc7540').actions;
        const vault = '0x' + '1'.repeat(40);
        const asset = '0x' + '2'.repeat(40);
        const sender = '0x' + '3'.repeat(40);
        const share = '0x' + '4'.repeat(40);
        const operator = '0x' + '5'.repeat(40);
        const word = (address: string) => address.slice(2).padStart(64, '0');
        const selectors = {
            requestDeposit: '0x85b77f45', requestRedeem: '0x7d41c86e',
            claimDeposit: '0x2e2d2984', claimRedeem: '0xba087652'
        };
        eq_(actions.length, 6);
        for (const action of actions) {
            const ids: string[] = [];
            const deposit = action.id.endsWith('Deposit');
            const prepared = await ActionResolver.prepare(action, vault, 1, async (to, abi, args) => {
                switch (abi.name) {
                    case 'share': return share;
                    case 'asset': return asset;
                    case 'decimals': return to === asset ? 6 : 18;
                    case 'isOperator':
                        deepEq_(args, [sender, operator]);
                        return false;
                    case 'balanceOf':
                        eq_(to, deposit ? asset : share);
                        deepEq_(args, [sender]);
                        break;
                }
                if (abi.name.endsWith('Request')) {
                    ids.push(args[0]);
                    eq_(args[1], sender);
                }
                return deposit ? 1_000_000n : 10n ** 18n;
            });
            eq_(prepared.needsSender, true);
            const [input, id] = prepared.fields;
            if (action.id.endsWith('Operator')) {
                input.value = operator;
                const { calls, rows } = await prepared.preview(sender);
                eq_(rows[0].value, 'false');
                eq_(calls[0].data, '0x558a7297' + word(operator) + (action.id === 'setOperator' ? '1' : '0').padStart(64, '0'));
                continue;
            }
            eq_(input.decimals, deposit ? 6 : 18);
            input.value = '42';
            const { calls, rows } = await prepared.preview(sender);
            deepEq_(ids, ['0', '0']);
            eq_(rows.every(row => !row.error), true);
            eq_(rows.find(row => row.label.startsWith('Pending')).value, '1');
            const amount = '2a'.padStart(64, '0');
            eq_(calls.length, action.id === 'requestDeposit' ? 2 : 1);
            if (calls.length === 2) {
                eq_(calls[0].to, asset);
                eq_(calls[0].data, '0x095ea7b3' + word(vault) + amount);
            }
            eq_(calls.at(-1).to, vault);
            eq_(calls.at(-1).data, selectors[action.id] + amount + word(sender).repeat(2));
            id.value = '9007199254740993';
            const updated = await prepared.preview(sender);
            deepEq_(ids.slice(2), [id.value, id.value]);
            deepEq_(updated.calls, calls);
        }
    },
    async 'app catalog resolves Timelock actions into intent calls'() {
        const response = await fetch(endpoint + '/api/apps');
        eq_(response.status, 200);
        const app = (await response.json()).find(item => item.id === 'timelock');
        const vault = '0x1111111111111111111111111111111111111111';
        const id = '0x' + 'a'.repeat(64);
        const selectors = { schedule: '0x01d5062a', scheduleBatch: '0x8f2a0bb0', cancel: '0xc4d252f5' };
        eq_(app.actions.length, 3);
        for (const action of app.actions) {
            const prepared = await ActionResolver.prepare(action, vault, 1, async () => 3600n);
            const values = {
                operationId: id, delay: '3600', target: vault, targets: JSON.stringify([vault]),
                values: '["0"]', payloads: '["0x"]'
            };
            for (const field of prepared.fields) {
                field.value = values[field.ref] ?? field.value;
            }
            const { calls } = await prepared.preview();
            eq_(calls.length, 1);
            eq_(calls[0].to, vault);
            eq_(calls[0].data.slice(0, 10), selectors[action.id]);
        }
    },
    async 'actions resolve nested reads and append as one validated group update'() {
        const response = await fetch(endpoint + '/api/actions');
        eq_(response.status, 200);
        const group = (await response.json()).find(item => item.id === 'erc4626');
        const vault = '0x1111111111111111111111111111111111111111';
        const token = '0x2222222222222222222222222222222222222222';
        const sender = '0x3333333333333333333333333333333333333333' as const;
        const first = await agent.save({ from: sender, chainId: 1, data: '0x1234' });
        const post = calls => fetch(endpoint + '/api/intent/' + first.key + '/append', {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ call: calls })
        });
        for (const action of group.actions) {
            let quotes = 0;
            const prepared = await ActionResolver.prepare(action, vault, 1, async (to, abi, args) => {
                if (abi.name === 'balanceOf') {
                    eq_(to, token);
                    eq_(args[0], sender);
                    return '12345678';
                }
                if (abi.name.startsWith('preview')) {
                    quotes++;
                    eq_(to, vault);
                    eq_(abi.name, 'preview' + action.name);
                    eq_(args[0], '9007199254740993');
                    return '123';
                }
                return abi.name === 'asset' ? token : to === token ? 6 : 18;
            });
            eq_(prepared.fields[0].decimals, ['withdraw', 'deposit'].includes(action.id) ? 6 : 18);
            prepared.fields[0].value = '9007199254740993';
            eq_(prepared.needsSender, true);
            const preview = await prepared.preview(sender);
            eq_(quotes, 1);
            eq_(preview.rows[0].value, '12.345678');
            eq_(preview.rows[1].value, ['deposit', 'withdraw'].includes(action.id) ? '0.000000000000000123' : '0.000123');
            const calls = preview.calls.map(call => ({ ...call, sender: { type: 'eoa' as const, address: sender } }));
            const batch = IntentData.createGroup(calls, () => 'id');
            const tx = batch.intents.at(-1).tx;
            eq_(tx.from, sender);
            eq_(batch.senderLocked, true);
            eq_(batch.intents.every(item => item.senderLocked), true);
            eq_(tx.data.endsWith(sender.slice(2)), true);
            if (action.id === 'mint') {
                eq_(calls[0].data.endsWith('007b'), true);
            }
            if (action.id === 'deposit') {
                const bad = await post([calls[0], { ...calls[1], data: '0x1234' }]);
                eq_(bad.ok, false);
                eq_((await new IntentsService().getIntent(first.key)).type, 'tx');
                const wrong = calls.map(call => ({ ...call, sender: { type: 'eoa', address: vault } }));
                eq_((await post(wrong)).ok, false);
                const result = await post(calls);
                if (!result.ok) {
                    throw new Error(await result.text());
                }
                const stored = await new IntentsService().getIntent(first.key);
                eq_(stored.type, 'group');
                if (stored.type === 'group') {
                    eq_(stored.intents.length, 3);
                    eq_(stored.intents[2].tx.data, tx.data);
                    eq_(IntentData.senderLocked(stored), true);
                    const service = new IntentsService();
                    const draft = { sender: { type: 'eoa' as const, name: 'Other', address: vault as TEth.Address }, delay: '', salt: '', predecessor: '' };
                    const save = await $promise.caught(service.save(first.key, { ...stored, draft }));
                    eq_(save.error?.message.includes('locked'), true);
                    const sent = await $promise.caught(service.submitIntent({
                        key: first.key, childKey: stored.intents[0].key, directSender: vault, transactionHash: hash
                    }));
                    eq_(sent.error?.message.includes('locked'), true);
                    const { entries, updated } = IntentData.reorder([stored], first.key, [stored.intents[0].key]);
                    eq_(IntentData.senderLocked(updated), false);
                    eq_(IntentData.senderLocked(entries.find(item => item.key === stored.intents[2].key)), true);
                }
            }
        }
        await agent.remove(first.key);
    },
    async 'append promotes a single intent in place and preserves existing children'() {
        const from = '0x1111111111111111111111111111111111111111';
        const first = await agent.save({ from, chainId: 1, data: '0x1234' });
        const call = { chainId: 1, to: from, data: '0xd0e30db0', value: '9007199254740993', abi: 'function deposit() payable' };
        const append = (key, data = call) => fetch(endpoint + '/api/intent/' + key + '/append', {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ call: data })
        });
        eq_((await append(first.key, { ...call, chainId: 2 })).ok, false);
        eq_((await append(first.key, { ...call, data: '0x12345678' })).ok, false);
        const response = await append(first.key);
        if (!response.ok) {
            throw new Error(await response.text());
        }
        eq_(response.status, 200);
        const group = await response.json();
        eq_(group.key, first.key);
        eq_(group.type, 'group');
        eq_(group.intents.length, 2);
        deepEq_(group.intents[0].tx, first.tx);
        eq_(group.intents[1].tx.from, from);
        eq_(group.intents[1].tx.value, call.value);
        eq_(group.intents[1].abis[0].includes('deposit'), true);
        eq_(group.intents.every(x => x.parentIntent === first.key), true);
        eq_(new Set([first.key, ...group.intents.map(x => x.key)]).size, 3);
        eq_((await append(group.intents[0].key)).ok, false);
        eq_((await append(first.key)).ok, true);
        const saved = await new IntentsService().getIntent(first.key);
        eq_('tx' in saved, false);
        if (saved.type === 'group') {
            eq_(saved.intents.length, 3);
            deepEq_(saved.intents.slice(0, 2), group.intents);
        }
        await agent.remove(first.key);
    },
    async 'EOA groups persist hashes in order and finalize writers individually'() {
        const from = '0x1111111111111111111111111111111111111111';
        const tx = { from, to: from, chainId: 1 } as const;
        const first = await agent.save(tx);
        const second = await agent.save(tx);
        const service = new IntentsService();
        const group = await service.groupIntents([first.key, second.key]);
        const hashA = '0x' + 'a'.repeat(64);
        const hashB = '0x' + 'b'.repeat(64);
        const post = (childKey, transactionHash, extra = {}) => fetch(endpoint + '/api/intent/' + group.key + '/submit', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ childKey, transactionHash, directSender: from, ...extra })
        });
        eq_((await post(second.key, hashB)).ok, false);
        const sent = await post(first.key, hashA);
        eq_(sent.ok, true);
        eq_((await sent.json()).group.intents[0].transactionHash, hashA);
        eq_((await agent.storeReceipts.getSingle(first.key)).transactionHash, hashA);
        eq_((await agent.storeReceipts.getAll()).some(x => x.key === second.key), false);
        eq_((await post(first.key, hashB)).ok, false);
        eq_((await post(second.key, hashA)).ok, false);
        eq_((await post(second.key, hashB, { directSender: '0x' + '2'.repeat(40) })).ok, false);
        eq_((await post(first.key, hashA, { receipt: { from, transactionHash: hashA, status: 1 } })).ok, true);
        eq_((await post(second.key, hashB)).ok, true);
        eq_((await service.getIntents()).some(x => x.key === group.key), false);
        eq_((await post(second.key, hashB, { receipt: { from, transactionHash: hashB, status: 1 } })).ok, true);
        agent.storeReceipts.cleanCache();
        eq_((await agent.storeReceipts.getSingle(first.key)).receipt.transactionHash, hashA);
        eq_((await agent.storeReceipts.getSingle(second.key)).receipt.transactionHash, hashB);
    },
    async 'promoted single receives its own transaction even after reordering'() {
        const from = '0x1111111111111111111111111111111111111111';
        const first = await agent.save({ from, to: from, chainId: 1 });
        const service = new IntentsService();
        const group = await service.appendCall(first.key, {
            to: from, chainId: 1, data: '0xd0e30db0', value: '1', abi: 'function deposit() payable'
        });
        const [original, added] = group.intents;
        await service.updateGroup(first.key, [added.key, original.key]);
        const hash = '0x' + '1'.repeat(64) as TEth.Hex;
        const hash2 = '0x' + '2'.repeat(64) as TEth.Hex;
        await service.submitIntent({ key: first.key, childKey: added.key, directSender: from, transactionHash: hash });
        eq_((await agent.storeReceipts.getAll()).some(x => x.key === first.key), false);
        const update = { key: first.key, childKey: original.key, directSender: from, transactionHash: hash2 };
        await service.submitIntent(update);
        await service.submitIntent({ ...update, receipt: { from, transactionHash: hash2, status: 1 } as any });
        agent.storeReceipts.cleanCache();
        eq_((await agent.storeReceipts.getSingle(first.key)).receipt.transactionHash, hash2);
        eq_((await agent.storeReceipts.getSingle(added.key)).transactionHash, hash);
    },
    async 'groups in request order and persists progress without releasing writers'() {
        const from = '0x1111111111111111111111111111111111111111';
        const first = await agent.save({ from, chainId: 1 });
        const other = await agent.save({ from, chainId: 2 });
        const mixed = await $promise.caught(new IntentsService().groupIntents([first.key, other.key]));
        notEq_(mixed.error, null);
        await agent.remove(other.key);
        const second = await agent.save({ from, chainId: 1 });
        const post = async (path, body) => fetch(endpoint + '/api/' + path, {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
        });
        const response = await post('intents/group', { keys: second.key + ',' + first.key });
        eq_(response.status, 200);
        const group = await response.json();
        eq_(group.type, 'group');
        deepEq_(group.intents.map(x => x.key), [second.key, first.key]);
        eq_(group.intents.every(x => x.parentIntent === group.key), true);
        const service = new IntentsService();
        const reordered = await post('intent/' + group.key + '/reorder', { keys: first.key + ',' + second.key });
        eq_(reordered.status, 200);
        deepEq_((await reordered.json()).intents.map(x => x.key), [first.key, second.key]);
        const account = { type: 'safe', address: from, operator: { type: 'eoa', address: from, key: 'private' } };
        const proposal = { action: 'safe-propose', status: 'proposed', account, safeTxHash: '0x' + '11'.repeat(32) };
        const path = 'intent/' + group.key + '/submit';
        eq_((await post(path, { submission: proposal })).status, 200);
        eq_((await post('intent/' + group.key + '/reorder', { keys: first.key })).ok, false);
        eq_((await post('intent/' + group.key + '/append', { call: {
            chainId: 1, to: from, data: '0xd0e30db0', value: '0', abi: 'function deposit() payable'
        } })).ok, false);
        const current = await service.getIntent(group.key);
        eq_(current.submission.status, 'proposed');
        eq_(JSON.stringify(current).includes('private'), false);
        eq_((await post(path, { transactionHash: hash })).ok, false);
        eq_((await post(path, { submission: { ...proposal, action: 'safe-confirm', status: 'ready', confirmations: 2 } })).ok, true);
        eq_((await service.getIntent(group.key)).submission.confirmations, 2);
        const execution = { ...proposal, action: 'safe-execute', status: 'executed' };
        eq_((await post(path, { submission: execution, receipt: { ...receipt, status: 0 } })).ok, false);
        eq_((await agent.storeReceipts.getAll()).some(x => x.key === first.key), false);
        eq_((await post(path, { submission: execution, receipt })).ok, false);
        const success = EventFragment.from('ExecutionSuccess(bytes32,uint256)').topicHash;
        const logs = [{ address: from, topics: [success, proposal.safeTxHash] }];
        for (let attempt = 0; attempt < 2; attempt++) {
            eq_((await post(path, { submission: execution, receipt: { ...receipt, logs } })).ok, true);
        }
        agent.storeReceipts.cleanCache();
        for (const key of [group.key, first.key, second.key]) {
            eq_((await agent.storeReceipts.getSingle(key)).transactionHash, hash);
        }
        eq_((await service.getIntents()).some(x => x.key === group.key), false);
    },
    async 'timelock scheduling keeps a single intent pending until execution'() {
        const service = new IntentsService();
        const from = '0x1111111111111111111111111111111111111111';
        const { key } = await agent.save({ from, chainId: 1 });
        const account = { type: 'timelock', address: from } as const;
        const schedule = ('0x' + '22'.repeat(32)) as `0x${string}`;
        await service.submitIntent({ key, submission: {
            account, action: 'timelock-schedule', status: 'scheduled', operationId: hash, transactionHash: schedule
        } });
        eq_((await service.getIntent(key)).submission.scheduleTransactionHash, schedule);
        await service.submitIntent({ key, submission: {
            account, action: 'timelock-execute', status: 'executed'
        }, receipt: { ...receipt, logs: [{
            address: from, topics: [EventFragment.from('CallExecuted(bytes32,uint256,address,uint256,bytes)').topicHash, hash]
        }] } as any });
        eq_((await agent.storeReceipts.getSingle(key)).transactionHash, hash);
    },
    async 'wallet endpoint uses the selected Safe and the submitted signature'() {
        const original = SafeServiceTransport.prototype.proposeTransaction;
        const safe = '0x1111111111111111111111111111111111111111';
        const owner = '0x2222222222222222222222222222222222222222';
        const signature = '0x' + '33'.repeat(65);
        let received;
        SafeServiceTransport.prototype.proposeTransaction = async function (request) {
            received = request;
        };
        try {
            const response = await fetch(endpoint + '/api/safe/wallet', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    chain: 'eth', safe, request: {
                        action: 'propose', owner, signature, hash, data: { to: owner, value: '1000000000000000001' }
                    }
                })
            });
            eq_(response.status, 200, await response.text());
            eq_(received.safeAddress, safe);
            eq_(received.safeTransaction.signatures.get(owner).data, signature);
            eq_(received.safeTransaction.data.value, '1000000000000000001');
        } finally {
            SafeServiceTransport.prototype.proposeTransaction = original;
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

import { App } from '@core/app/App';
import { ServerCommandExecutor } from '@core/services/ServerCommandExecutor';
import { ServerService } from '@core/services/ServerService';
import { Config } from '@dequanto/config/Config';
import { $console } from '@core/utils/$console';
import { $logger } from '@dequanto/utils/$logger';
import { CAbi } from '@core/commands/list/CAbi';
import { $cli } from '@core/utils/$cli';
import { AccountsService } from '@core/services/AccountsService';
import { UTest } from 'atma-utest';
import { TestUtils } from '../TestUtils';
import { $promise } from '@dequanto/utils/$promise';

const getSession = AccountsService.getSession;
UTest.create({
    $before() {
        AccountsService.getSession = async () => ({});
    },
    $after() {
        AccountsService.getSession = getSession;
    },
    async 'API setup and account creation reject missing inputs without prompting' () {
        let cases = [
            { url: '/api/auth/2fa/setup', message: 'Missing required parameter: -p, --pin' },
            { url: '/api/auth/2fa/setup', body: { pin: 'test-pin' }, message: 'Provide seed for non-interactive 2FA setup' },
            { url: '/api/accounts/add', message: 'Missing required parameter: -n, --name' },
        ];
        for (let test of cases) {
            let { error } = await $promise.caught(TestUtils.api({ url: test.url, method: 'post', body: { local: true, ...test.body } }));
            notEq_(error, null);
            has_((error as any).content?.message ?? error!.message, test.message);
        }
    },

    async 'HTTP requests keep the startup configuration source' () {
        const fetch = Config.fetch;
        const session = AccountsService.getSession;
        try {
            for (const isLocal of [true, false]) {
                const app = new App();
                app.configSource = { isLocal, 'config-global': 'startup.yml' };
                app.config = undefined;
                const sessions: Record<string, any>[] = [];
                const configs: Record<string, any>[] = [];
                AccountsService.getSession = async params => {
                    sessions.push(params);
                    return {};
                };
                Config.fetch = async params => {
                    configs.push(params);
                    return { toJSON: () => ({}) } as any;
                };
                const server = await new ServerService(app).createServer();
                const override = isLocal ? 'global' : 'local';
                await server.execute(`/api/config?${override}=true&config-global=request.yml`, 'get');
                const { error } = await $promise.caught(server.execute('/api/auth/2fa/setup', 'post', {
                    local: !isLocal, global: isLocal, isLocal: !isLocal,
                    configGlobal: 'request.yml', pin: 'test-pin'
                }));
                has_((error as any).content.message, 'Provide seed');
                eq_(sessions.length, 2);
                eq_(configs.length, 1);
                eq_(configs[0].isLocal, isLocal);
                for (const params of sessions) {
                    eq_(params.local, isLocal);
                    eq_(params.global, !isLocal);
                    eq_(params.isLocal, isLocal);
                    eq_($cli.isLocal(params), isLocal);
                }
                for (const config of configs) {
                    eq_(config['config-global'], 'startup.yml');
                    eq_(config.configGlobal, undefined);
                }
                eq_(sessions[1].pin, 'test-pin');
            }
        } finally {
            AccountsService.getSession = session;
            Config.fetch = fetch;
        }
    },

    async 'request parameters are sanitized before session lookup and command execution' () {
        const session = AccountsService.getSession;
        const app = new App();
        const input = {
            ['__proto__']: 'ignored',
            constructor: 'ignored',
            prototype: 'ignored',
            toString: 'ignored',
            'config-global': 'ignored',
            configAccounts: 'ignored',
            'session-account': 'ignored',
            account: 'selected',
            args: [{ amount: '42', configGlobal: 'keep', ['__proto__']: {}, 'x.constructor': 1, 'x[prototype]': 2 }]
        };
        Object.setPrototypeOf(input, { inherited: true });
        try {
            AccountsService.getSession = async params => {
                deepEq_(Object.keys(params).sort(), ['account', 'args', 'global', 'isLocal', 'local']);
                deepEq_((params as any).args, [{ amount: '42', configGlobal: 'keep' }]);
                return { 'session-account': 'saved' };
            };
            await ServerCommandExecutor.execute({
                command: 'check-params',
                description: [],
                async process (_args, params) {
                    eq_(params.account, 'selected');
                    eq_(params['session-account'], 'saved');
                    deepEq_((params as any).args, [{ amount: '42', configGlobal: 'keep' }]);
                }
            }, [], input, app);
            eq_(Object.hasOwn(input.args[0], '__proto__'), true);
        } finally {
            AccountsService.getSession = session;
        }
    },

    async 'HTTP requests reuse the CLI config and keep the API environment separate' () {
        const fetch = Config.fetch;
        const app = new App();
        app.config = { toJSON: () => ({ network: 'startup' }) } as any;
        try {
            Config.fetch = async () => {
                throw new Error('Unexpected config reload');
            };
            const command = {
                command: 'check-environment',
                description: [],
                async process (_args, _params, request: App) {
                    eq_(request.config, app.config);
                    eq_(request.env, 'api');
                    eq_(request.isJsonOnly(), true);
                }
            };
            await ServerCommandExecutor.execute(command, [], {}, app);
            eq_(app.env, 'cli');
            eq_('env' in app.config, false);
        } finally {
            Config.fetch = fetch;
        }
    },

    async 'API output is silent and CLI JSON mode prints only the final result' () {
        const app = new App();
        const original = {
            log: $logger.log, result: $logger.result, table: $logger.table, toast: $logger.toast,
            consoleLog: console.log, jsonOnly: $console.isJsonOnly()
        };
        const output: string[] = [];
        let selector: unknown;
        let result: unknown;
        try {
            $console.setJsonOnly(false);
            $logger.log = message => { output.push(message); };
            $logger.result = () => { output.push('result'); };
            $logger.toast = () => { output.push('toast'); };
            $logger.table = () => { output.push('table'); };
            console.log = value => { output.push(value); };
            result = await ServerCommandExecutor.execute({
                command: 'check-output',
                description: [],
                async process () {
                    await $promise.wait(5);
                    $console.log('API log');
                    $console.toast('API progress');
                    $console.table([['API table']]);
                    $console.result('API result');
                    $console.json('API JSON');
                    return 'response';
                }
            }, [], {}, app);
            const sig = CAbi().subcommands.find(x => x.command === 'sig');
            selector = await ServerCommandExecutor.execute(sig, ['transfer(address,uint256)'], {}, app);
            eq_($console.isJsonOnly(), false);
            $console.setMode(app.env, true);
            $console.log('CLI progress');
            $console.result('CLI result');
            $console.json('CLI JSON');
            $console.setMode(app.env);
            $console.log('CLI log');
        } finally {
            $logger.log = original.log;
            $logger.result = original.result;
            $logger.toast = original.toast;
            $logger.table = original.table;
            console.log = original.consoleLog;
            $console.setJsonOnly(original.jsonOnly);
        }
        eq_(result, 'response');
        eq_(selector, '0xa9059cbb');
        deepEq_(output, ['"CLI JSON"', 'CLI log']);
    },

    async 'account mutations require POST' () {
        let { error } = await $promise.caught(TestUtils.api('/api/accounts/add?local=true'));
        notEq_(error, null);
        has_((error as any).content?.message ?? error!.message, 'endpoint not Found: <GET>');
    },
});

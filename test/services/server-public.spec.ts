import { UTest } from 'atma-utest';
import { App } from '@core/app/App';
import { AccountsService } from '@core/services/AccountsService';
import { PublicApi } from '@core/services/PublicApi';
import { ServerService } from '@core/services/ServerService';
import { $console } from '@core/utils/$console';
import { createServer } from 'http';
import type { AddressInfo } from 'net';
import { Application, type HttpResponse } from 'atma-server';

let previousRoot: Application;

UTest.create({
    async $before() {
        // Reproduce a private server starting before the public server in the same process.
        previousRoot = Application.current;
        const app = new App();
        app.config = {} as any;
        Application.current = await new ServerService(app).createServer();
    },
    $after() {
        Application.current = previousRoot;
    },

    async 'public API grants CORS only to the configured browser origin'() {
        const previous = process.env.WEB_UI;
        const origin = 'https://0xweb.org';
        try {
            for (const configured of [false, true]) {
                process.env.WEB_UI = configured ? origin + '/' : '';
                const app = new App();
                app.config = {} as any;
                const server = await new ServerService(app).createServer({ public: true });
                const http = createServer((req, res) => server.process(req, res));
                await new Promise<void>(resolve => http.listen(0, '127.0.0.1', resolve));
                const base = 'http://127.0.0.1:' + (http.address() as AddressInfo).port;
                try {
                    for (const source of [origin, origin + '.example']) {
                        const expected = configured && source === origin ? origin : null;
                        const headers = { Origin: source };
                        const url = base + '/api/hardhat/simulate-batch';
                        const preflight = await fetch(url, {
                            method: 'OPTIONS',
                            headers: { ...headers, 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'content-type' }
                        });
                        eq_(preflight.status, expected ? 204 : 403);
                        eq_(preflight.headers.get('access-control-allow-origin'), expected);
                        if (expected) {
                            has_(preflight.headers.get('access-control-allow-methods'), 'POST');
                            has_(preflight.headers.get('access-control-allow-headers'), 'Content-Type');
                        }
                        for (const path of ['/api/config', '/api/discovery']) {
                            const response = await fetch(base + path, { headers });
                            eq_(response.status, 200);
                            eq_(response.headers.get('access-control-allow-origin'), expected);
                            await response.json();
                        }
                        const response = await fetch(url, {
                            method: 'POST',
                            headers: { ...headers, 'Content-Type': 'application/json' },
                            body: JSON.stringify({ batch: { calls: Array(11).fill({}) } })
                        });
                        eq_(response.status, 400);
                        eq_(response.headers.get('access-control-allow-origin'), expected);
                        await response.text();
                    }
                } finally {
                    await new Promise<void>(resolve => http.close(() => resolve()));
                }
            }
        } finally {
            if (previous == null) {
                delete process.env.WEB_UI;
            } else {
                process.env.WEB_UI = previous;
            }
        }
    },

    async 'public server serves the production UI and limits static files'() {
        const app = new App();
        app.config = {} as any;
        const server = await new ServerService(app).createServer({ public: true, dev: true });
        const http = createServer((req, res) => server.process(req, res));
        await new Promise<void>(resolve => http.listen(0, '127.0.0.1', resolve));
        const base = `http://127.0.0.1:${(http.address() as AddressInfo).port}`;
        try {
            for (const path of ['/', '/index.html', '/contracts', '/c/Token/functions?chain=eth', '/contract/chainlink%2Foracle-eth?chain=eth', '/intents', '/address-book']) {
                const response = await fetch(base + path);
                eq_(response.status, 200, path);
                eq_((await response.text()).includes('lib/www/main_index.js'), true, path);
            }
            for (const path of ['/lib/www/main_index.js?v=1', '/lib/www/main_vendor.js', '/lib/www/main_index.css',
                '/src/www/assets/logo.svg', '/src/www/assets/logo-text.svg', '/src/www/assets/icons/favicon.png']) {
                const response = await fetch(base + path);
                eq_(response.status, 200, path);
                await response.arrayBuffer();
            }
            const fonts = await fetch(base + '/src/www/assets/fonts/fonts.css');
            eq_(fonts.status, 200);
            const css = await fonts.text();
            eq_(css.includes('https:'), false);
            const files = Array.from(css.matchAll(/url\(([^)]+)\)/g), match => match[1]);
            has_(files, 'inter-latin.woff2');
            has_(files, 'jetbrains-mono-latin.woff2');
            for (const file of files) {
                const font = await fetch(new URL(file, fonts.url));
                eq_(font.status, 200, file);
                eq_(Buffer.from(await font.arrayBuffer()).toString('ascii', 0, 4), 'wOF2');
            }
            for (const path of ['/index.dev.html', '/package.json', '/lib/cli.js', '/src/www/layouts/App.mask', '/mcp']) {
                const response = await fetch(base + path);
                eq_(response.status, 404, path);
                await response.text();
            }
        } finally {
            await new Promise<void>(resolve => http.close(() => resolve()));
        }
    },
    async 'public API has isolated configuration and no account session or private routes'() {
        const app = new App();
        app.config = { pin: 'private-fixture', accounts: [{ key: 'secret' }], web3: {
            eth: { chainId: 1, endpoints: [{ url: 'https://eth.drpc.org', options: { headers: { authorization: 'private-fixture' } } }] }
        } } as any;
        app.chain = {
            platform: 'eth',
            client: { getCode: async () => '0x1234' }
        } as any;
        const session = AccountsService.getSession;
        let sessions = 0;
        AccountsService.getSession = async () => {
            sessions++;
            return {};
        };
        try {
            const server = await new ServerService(app).createServer({ public: true });
            const request = async (path: string, method: 'get' | 'post' = 'get', body?: any) => {
                return await server.execute(path, method, body) as HttpResponse;
            };
            const response = await request('/api/config');
            eq_(response.statusCode, 200);
            const config = JSON.parse(response.content);
            deepEq_(Object.keys(config), ['public', 'web3']);
            eq_(config.public, true);
            eq_(config.web3.eth.chainId, 1);
            eq_(config.web3.hardhat, null);
            deepEq_(config.web3.eth.endpoints, [{ url: 'https://eth.drpc.org' }]);
            eq_(response.content.includes('private-fixture'), false);
            const paths = (await request('/api/discovery')).content.paths;
            for (const path of ['/config', '/c/list', '/c/events-summary/{Address}', '/hardhat/simulate', '/actions', '/apps', '/rpc/eth_getCode']) {
                notEq_(paths[path], null);
            }
            for (const path of Object.keys(paths)) {
                eq_(/^\/(account|auth|intent\/|intents|safe|tx|deployment)/.test(path), false);
            }
            for (const path of ['/api/intents/list', '/api/accounts/list', '/api/rpc/eth_chainId']) {
                const response = await request(path).catch(e => e);
                eq_(response.content.statusCode, 404);
            }
            const mcp = await request('/mcp', 'post', {}).catch(e => e);
            eq_(mcp.content ?? mcp, 'Not Found');
            eq_((await request('/api/config?set=foo')).statusCode, 400);
            eq_((await request('/api/gas/price?chain=hardhat')).statusCode, 400);
            eq_((await request('/api/hardhat/simulate-batch', 'post', { batch: { calls: Array(11).fill({}) } })).statusCode, 400);
            const code = await request('/api/rpc/eth_getCode?chain=eth&arg0=0x1111111111111111111111111111111111111111&arg1=latest');
            eq_(code.statusCode, 200);
            eq_(JSON.parse(code.content), '0x1234');
            eq_(sessions, 0);
        } finally {
            AccountsService.getSession = session;
            $console.setMode('cli');
        }
    },
    'explicit browser RPC overrides and public resource limits'() {
        const endpoints = ['https://eth.drpc.org', 'wss://eth.drpc.org'];
        const policy = new PublicApi({ web3: { eth: { endpoints: endpoints.map(url => ({ url })) } } } as any);
        deepEq_(policy.config.web3.eth.endpoints.map(x => x.url), endpoints);
        const page: any = { from: '2026-01-01', to: '2026-01-08' };
        const check = () => policy.validate('/contract/events-parsed/:Address', ['Token'], page, {} as any);
        eq_(check(), null);
        deepEq_(page.max, { blocks: 1_000, logs: 200 });
        page.max.logs++;
        notEq_(check(), null);
        page.max.logs--;
        page.to = '2026-03-01';
        notEq_(check(), null);
        page.stream = true;
        page.event = 'CallScheduled(bytes32,uint256,address,uint256,bytes,bytes32,uint256)';
        delete page.max;
        eq_(check(), null);
        notEq_(policy.validate('/contract/events-summary/:Address', ['Token'], page, {} as any), null);
        page.to = '2025-12-01';
        notEq_(check(), null);
        page.to = '2026-01-31';
        eq_(check(), null);
        eq_(page.max, undefined);
        delete page.to;
        notEq_(check(), null);
        page.from = '0';
        eq_(check(), null);
        page.from = '23049699';
        eq_(check(), null);
        page.from = '-1';
        notEq_(check(), null);
        page.from = '23049699';
        page.event = [page.event, 'RoleGranted(bytes32,address,address)'];
        eq_(check(), null);
        page.event.push('*');
        notEq_(check(), null);
        page.event.pop();
        page.cursor = 'older';
        notEq_(check(), null);
        delete page.cursor;
        page.event = 'Transfer(address,address,uint256)';
        notEq_(check(), null);
        page.event = '*';
        notEq_(check(), null);
        const first = policy.acquire('/hardhat/trace');
        const second = policy.acquire('/hardhat/simulate');
        eq_(policy.acquire('/contract/events-summary/:Address'), null);
        first();
        second();
        for (let i = 2; i < 30; i++) {
            const release = policy.acquire('/hardhat/trace');
            notEq_(release, null);
            release();
        }
        eq_(policy.acquire('/hardhat/trace'), null);
        notEq_(policy.acquire('/config'), null);
    }
});

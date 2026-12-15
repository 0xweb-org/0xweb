import { UTest } from 'atma-utest';
import { createServer, Server } from 'http';
import { AddressInfo } from 'net';
import { App } from '@core/app/App';
import { ServerService } from '@core/services/ServerService';
import { $console } from '@core/utils/$console';

async function listen(server: Server) {
    await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
    return (server.address() as AddressInfo).port;
}

async function close(server: Server) {
    await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
}

UTest.create({
    async 'starts on a free port and resolves port configuration'() {
        const server = createServer();
        const port = await listen(server);
        await close(server);
        for (const [requested, configured, expected] of [
            [port, 1234, port],
            [undefined, port, port]
        ]) {
            const service = new ServerService({ config: { $get: async () => configured } } as any);
            let started: any;
            service.start = async params => { started = params; };
            await service.ensure({ port: requested, dev: true });
            deepEq_(started, { port: expected, dev: true });
        }
    },
    async 'recognizes an existing 0xweb server'() {
        let path: string;
        const server = createServer((req, res) => {
            path = req.url;
            res.end(JSON.stringify({ name: '0xweb', version: '0.11.15' }));
        });
        const port = await listen(server);
        const original = $console.log;
        let message: string;
        $console.log = value => { message = value; };
        try {
            const service = new ServerService(new App());
            service.start = async () => { throw new Error('Unexpected start'); };
            await service.ensure({ port, dev: false });
            eq_(path, '/api/version');
            has_(message, `already running at port ${port}`);
        } finally {
            $console.log = original;
            await close(server);
        }
    },
    async 'rejects other services and failed version responses'() {
        for (const [status, body] of [
            [200, '{"name":"other","version":"1"}'],
            [200, '{"name":"0xweb"}'],
            [200, 'not json'],
            [500, '{"name":"0xweb","version":"1"}']
        ] as const) {
            const server = createServer((_req, res) => {
                res.statusCode = status;
                res.end(body);
            });
            const port = await listen(server);
            try {
                const service = new ServerService(new App());
                let error: Error;
                try {
                    await service.ensure({ port, dev: false });
                } catch (caught) {
                    error = caught;
                }
                has_(error?.message, `Port ${port} is busy`);
            } finally {
                await close(server);
            }
        }
    }
});

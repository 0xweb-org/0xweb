import { UTest } from 'atma-utest';
import { App } from '@core/app/App';
import { ServerService } from '@core/services/ServerService';
import { Generator } from '@dequanto/gen/Generator';
import { createServer } from 'http';
import type { AddressInfo } from 'net';

UTest.create({
    async 'HTTP contract info only returns deployed metadata and source files'() {
        const app = await new ServerService(new App()).createServer();
        const server = createServer((req, res) => app.process(req, res));
        const address = '0x' + '1'.repeat(40);
        const implementation = '0x' + '2'.repeat(40);
        const original = Generator.prototype.generate;
        let calls = 0;
        try {
            Generator.prototype.generate = async function () {
                calls++;
                eq_(this.options.save, false);
                eq_(this.options.source.abi, address);
                eq_(this.options.source.path, null);
                return {
                    contractName: 'Vault', implementation,
                    files: [
                        { kind: 'source', path: 'Vault.sol', content: 'contract Vault {}' },
                        { kind: 'binding', path: 'Vault.ts', content: 'binding' }
                    ]
                } as any;
            };
            await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
            const base = 'http://127.0.0.1:' + (server.address() as AddressInfo).port + '/api';
            const response = await fetch(base + '/c/info/' + address);
            const info = await response.json() as any;
            eq_(response.status, 200, info.error);
            eq_(info.platform, 'eth');
            eq_(info.contractName, 'Vault');
            eq_(info.implementation, implementation);
            eq_(info.files.length, 1);
            eq_(info.files[0].content, 'contract Vault {}');
            eq_(info.files[0].written, false);
            eq_((await fetch(base + '/contract/info/Contract.sol')).ok, false);
            eq_((await fetch(base + '/c/info/' + address + '?source=Contract.sol')).ok, false);
            eq_(calls, 1);
        } finally {
            Generator.prototype.generate = original;
            server.close();
        }
    }
});

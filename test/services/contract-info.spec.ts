import { UTest } from 'atma-utest';
import { App } from '@core/app/App';
import { ServerService } from '@core/services/ServerService';
import { Generator } from '@dequanto/gen/Generator';
import { createServer } from 'http';
import type { AddressInfo } from 'net';

UTest.create({
    async 'HTTP contract info only returns deployed metadata and source files'() {
        const address = '0x' + 'A'.repeat(40);
        const implementation = '0x' + '2'.repeat(40);
        const content = 'contract Vault { uint256 public total; }';
        const root = new App();
        let sourceCalls = 0;
        const explorer = {
            async getContractAbi(key: string) {
                eq_(key, address.toLowerCase());
                return { implementation, abi: JSON.stringify([{ type: 'function', name: 'total', inputs: [], outputs: [{ type: 'uint256' }] }]) };
            },
            async getContractSource(key: string) {
                eq_(key, implementation);
                sourceCalls++;
                return { SourceCode: { contractName: 'Vault', files: { 'Vault.sol': { content } } } };
            }
        };
        root.chain = { platform: 'eth', client: { platform: 'eth' }, explorer } as any;
        const app = await new ServerService(root).createServer();
        const server = createServer((req, res) => app.process(req, res));
        const original = Generator.prototype.generate;
        try {
            Generator.prototype.generate = async () => {
                throw new Error('Address lookups must not generate wrappers');
            };
            await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
            const base = 'http://127.0.0.1:' + (server.address() as AddressInfo).port + '/api';
            const abis = await (await fetch(base + '/abi/get?contracts=' + address + '&chain=eth')).json() as any;
            eq_(abis[address.toLowerCase()][0].name, 'total');
            eq_(sourceCalls, 0);
            const response = await fetch(base + '/c/info/' + address);
            const info = await response.json() as any;
            eq_(response.status, 200, info.error);
            eq_(info.platform, 'eth');
            eq_(info.contractName, 'Vault');
            eq_(info.implementation, implementation);
            eq_(info.files.length, 1);
            eq_(info.files[0].content, content);
            eq_(info.files[0].written, false);
            eq_((await fetch(base + '/contract/info/Contract.sol')).ok, false);
            eq_((await fetch(base + '/c/info/' + address + '?source=Contract.sol')).ok, false);
            eq_(sourceCalls, 1);
            const slots = await (await fetch(base + '/c/vars/' + address + '?chain=eth')).json() as any;
            eq_(slots[0]?.name, 'total', slots.error);
        } finally {
            Generator.prototype.generate = original;
            server.close();
        }
    }
});

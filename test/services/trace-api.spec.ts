import { UTest } from 'atma-utest';
import { HardhatService } from '@core/services/HardhatService';
import { TestUtils } from '../TestUtils';

UTest.create({
    async 'exposes decoded traces through POST API'() {
        const trace = HardhatService.prototype.trace;
        const address = '0x1111111111111111111111111111111111111111';
        const result = {
            call: { type: 'CALL', to: address, method: null, args: null, return: '0x', abi: null, failed: false, calls: [], input: '0x' },
            formatted: 'Trace output'
        };
        let received;
        HardhatService.prototype.trace = async function (params) {
            received = params;
            return result as any;
        };
        try {
            const response = await TestUtils.api({
                url: '/api/hardhat/trace', method: 'post',
                body: { chain: 'eth', from: address, to: address, data: '0x', value: '123', block: 0 }
            });
            deepEq_(response, result);
            eq_(received.chain, 'eth');
            eq_(received.from, address);
            eq_(received.to, address);
            eq_(received.data, '0x');
            eq_(BigInt(received.value), 123n);
            eq_(received.block, 0);
        } finally {
            HardhatService.prototype.trace = trace;
        }
    }
});

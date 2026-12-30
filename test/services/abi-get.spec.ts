import { UTest } from 'atma-utest';
import { AbiService } from '@core/services/AbiService';
import { $contract } from '@dequanto/utils/$contract';
import { $abiParser } from '@dequanto/utils/$abiParser';
import { $abiUtils } from '@dequanto/utils/$abiUtils';
import { BlockchainExplorerFactory } from '@dequanto/explorer/BlockchainExplorerFactory';
import { $promise } from '@dequanto/utils/$promise';
import { TestUtils } from '../TestUtils';

UTest.create({
    async 'store lookup, explorer fallback, filtering and bounded parallelism'() {
        const getExplorer = BlockchainExplorerFactory.getAsync;
        const lookup = $contract.store.getAbiItem;
        const register = $contract.store.register;
        const transfer = JSON.parse(JSON.stringify($abiParser.parseMethod('transfer(address to, uint256 amount) returns (bool)')));
        const approve = JSON.parse(JSON.stringify($abiParser.parseMethod('approve(address spender, uint256 amount) returns (bool)')));
        const selector = $abiUtils.getMethodSignature(transfer);
        const approveSelector = $abiUtils.getMethodSignature(approve);
        let known = [transfer];
        let calls: string[] = [];
        let active = 0;
        let peak = 0;
        let registrations = 0;
        const address = (i: number) => '0x' + i.toString(16).padStart(40, '0');
        $contract.store.getAbiItem = hex => {
            const item = known.find(item => $abiUtils.getMethodSignature(item) === hex);
            return item ? [item] : [];
        };
        $contract.store.register = meta => { registrations++; known.push(...meta.abi); };
        BlockchainExplorerFactory.getAsync = async () => ({
            async getContractAbi(contract) {
                calls.push(contract);
                active++;
                peak = Math.max(peak, active);
                await $promise.wait(10);
                active--;
                return { abi: JSON.stringify([transfer, approve]) };
            }
        }) as any;
        try {
            deepEq_(await AbiService.get(`${address(1)}:${selector}`), { [address(1)]: [transfer] });
            eq_(calls.length, 0);
            deepEq_(await AbiService.get(`${address(2)}:${approveSelector}`), { [address(2)]: [approve] });
            eq_(calls.length, 1);
            eq_(registrations, 1);
            deepEq_(await AbiService.get(`${address(3)}:${approveSelector}`), { [address(3)]: [approve] });
            eq_(calls.length, 1);
            const full = await AbiService.get(Array.from({ length: 7 }, (_, i) => address(i + 10)).join(';'));
            eq_(Object.keys(full).length, 7);
            eq_(full[address(10)].length, 2);
            eq_(peak, 3);
            // Later workers see the selectors registered by the first three explorer requests.
            known = [];
            calls = [];
            await AbiService.get(Array.from({ length: 7 }, (_, i) => `${address(i + 20)}:${selector}`).join(';'));
            eq_(calls.length, 3);
            const before = calls.length;
            for (const invalid of ['', address(1) + ':', address(1) + ':0x123', 'invalid', address(1) + '::']) {
                const { error } = await $promise.caught(AbiService.get(invalid));
                notEq_(error, null);
            }
            eq_(calls.length, before);
            const missing = await $promise.caught(AbiService.get(`${address(40)}:0x00000000`));
            has_(missing.error.message, 'not found');
            const count = calls.length;
            const merged = await AbiService.get(`${address(1)}:${selector};${address(1)}:${selector},${approveSelector}`);
            deepEq_(merged[address(1)], [transfer, approve]);
            eq_(calls.length, count);
            const complete = await AbiService.get(`${address(1)}:${selector};${address(1)};`);
            deepEq_(complete[address(1)], [transfer, approve]);
            eq_(calls.length, count + 1);
            const response = await TestUtils.api('/api/abi/get?contracts=' + encodeURIComponent(`${address(1)}:${selector}`));
            deepEq_(response, { [address(1)]: [transfer] });
        } finally {
            BlockchainExplorerFactory.getAsync = getExplorer;
            $contract.store.getAbiItem = lookup;
            $contract.store.register = register;
        }
    }
});

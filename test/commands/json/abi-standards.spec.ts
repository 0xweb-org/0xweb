import { UTest } from 'atma-utest';
import { readFileSync } from 'fs';
import { CliUtils } from '../../CliUtils';
import { AbiService } from '@core/services/AbiService';

UTest.create({
    $config: { timeout: 30_000 },

    async 'lists metadata and returns the original ABI by case-insensitive ID'() {
        const items = await CliUtils.forkJson('abi standards --json');
        const descriptions = JSON.parse(readFileSync('data/standards-metas.json', 'utf8'));
        eq_(items.length, Object.keys(descriptions).length);
        eq_(new Set(items.map(item => item.id.toLowerCase())).size, items.length);
        for (const item of items) {
            deepEq_(item, { id: item.id, name: item.id, description: descriptions[item.id + '.json'] });
        }
        const standard = await CliUtils.forkJson('abi standard eRc4626 --json');
        const abi = JSON.parse(readFileSync('dequanto/src/prebuilt/openzeppelin/ERC4626.json', 'utf8'));
        deepEq_(standard, { ...items.find(item => item.id === 'ERC4626'), abi });
    },

    async 'unknown IDs report how to list available standards'() {
        const error = await AbiService.standard('missing').catch(error => error);
        has_(error.message, '0xweb abi standards');
    }
});

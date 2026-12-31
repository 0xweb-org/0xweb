import alot from 'alot';
import { Directory, File } from 'atma-io';
import { UAction } from 'atma-utest';
import type { TAbiItem } from '@dequanto/types/TAbi';

UAction.create({
    async 'openzeppelin'() {
        const source = './dequanto/src/prebuilt/openzeppelin/';
        const files = await Directory.readFilesAsync(source, '**.json');
        const root = new Directory(source).uri;
        const metas = await File.readAsync<Record<string, string>>('./data/standards-metas.json');
        const ids = new Set<string>();
        const rows: string[] = [];

        for (const file of alot(files).sortBy(file => file.uri.toString()).toArray()) {
            const path = file.uri.toRelativeString(root);
            const id = file.uri.file.replace(/\.json$/, '');
            const description = metas[path]?.trim();
            if (!description || ids.has(id.toLowerCase())) {
                throw new Error('Missing description or duplicate standard ID for ' + path);
            }
            ids.add(id.toLowerCase());
            delete metas[path];

            const abi = await file.readAsync<TAbiItem[]>();
            if (!Array.isArray(abi)) {
                throw new Error('Expected an ABI array in ' + path);
            }
            rows.push(JSON.stringify({ id, name: id, description, abi }));
        }

        if (!rows.length || Object.keys(metas).length) {
            throw new Error('Check OpenZeppelin sources for unmatched metadata: ' + Object.keys(metas).join(', '));
        }

        const json = '[\n' + rows.join(',\n') + '\n]\n';
        await File.writeAsync('./data/standards-abis.json', json, { skipHooks: true });
        console.log('Built ' + rows.length + ' OpenZeppelin ABIs.');
    }
});

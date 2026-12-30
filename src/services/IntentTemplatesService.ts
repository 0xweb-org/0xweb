import { Directory } from 'atma-io';
import { $path } from '@core/utils/$path';
import type { IIntentTemplateGroup } from '@core/models/IIntentTemplate';

export class IntentTemplatesService {
    async list(): Promise<IIntentTemplateGroup[]> {
        const files = await Directory.readFilesAsync($path.resolve('/data/intent-templates/'), '*.json');
        const groups = await Promise.all(files.map(file => file.readAsync<IIntentTemplateGroup>()));
        const ids = new Set<string>();
        for (const group of groups) {
            if (group.kind !== 'group' || !group.id || ids.has(group.id) || !Array.isArray(group.templates)) {
                throw new Error('Invalid or duplicate intent template group: ' + group.id);
            }
            ids.add(group.id);
        }
        return groups;
    }
}

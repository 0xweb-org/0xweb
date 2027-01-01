import { File } from 'atma-io';
import { $path } from '@core/utils/$path';
import type { IActionGroup } from '@core/models/IAction';

export class ActionsService {
    async list(): Promise<IActionGroup[]> {
        const groups = await File.readAsync<IActionGroup[]>($path.resolve('/data/actions.json'));
        const ids = new Set<string>();
        for (const group of groups) {
            if (group.kind !== 'group' || !group.id || ids.has(group.id) || !Array.isArray(group.actions)) {
                throw new Error('Invalid or duplicate action group: ' + group.id);
            }
            ids.add(group.id);
        }
        return groups;
    }
}

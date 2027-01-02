import type { IContractApp } from '@core/models/IContractApp';
import { File } from 'atma-io';
import { $path } from '@core/utils/$path';
import type { IActionGroup } from '@core/models/IAction';

export class ActionsService {
    async apps(): Promise<IContractApp[]> {
        const [apps, groups] = await Promise.all([
            File.readAsync<IContractApp<string>[]>($path.resolve('/data/apps.json')),
            this.list()
        ]);
        const byId = new Map(groups.flatMap(group => group.actions.map(action => [group.id + '.' + action.id, action] as const)));
        return apps.map(app => ({
            ...app,
            actions: app.actions.map(id => {
                const action = byId.get(id);
                if (!action) {
                    throw new Error('Unknown action in ' + app.id + ': ' + id);
                }
                return action;
            })
        }));
    }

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

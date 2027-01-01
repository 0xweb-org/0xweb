import type { ICommand } from '../ICommand';
import { ActionsService } from '@core/services/ActionsService';
import { $console } from '@core/utils/$console';

export function CActions(): ICommand {
    return {
        command: 'actions',
        description: ['List contract actions grouped by standard'],
        api: { method: 'get' },
        params: {
            '--json': { description: 'Print action groups as JSON' }
        },
        async process() {
            const groups = await new ActionsService().list();
            $console.result(groups);
            return groups;
        }
    };
}

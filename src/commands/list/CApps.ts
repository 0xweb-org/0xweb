import type { ICommand } from '../ICommand';
import { ActionsService } from '@core/services/ActionsService';
import { $console } from '@core/utils/$console';

export function CApps(): ICommand {
    return {
        command: 'apps',
        description: ['List contract apps with their views and actions'],
        api: { method: 'get' },
        params: {
            '--json': { description: 'Print contract apps as JSON' }
        },
        async process() {
            const apps = await new ActionsService().apps();
            $console.result(apps);
            return apps;
        }
    };
}

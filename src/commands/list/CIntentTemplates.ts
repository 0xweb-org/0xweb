import type { ICommand } from '../ICommand';
import { IntentTemplatesService } from '@core/services/IntentTemplatesService';
import { $console } from '@core/utils/$console';

export function CIntentTemplates(): ICommand {
    return {
        command: 'intent-templates',
        description: ['List contract intent templates grouped by standard'],
        api: { method: 'get' },
        params: {
            '--json': { description: 'Print template groups as JSON' }
        },
        async process() {
            const groups = await new IntentTemplatesService().list();
            $console.result(groups);
            return groups;
        }
    };
}

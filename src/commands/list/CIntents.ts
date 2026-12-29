import { ICommand } from '../ICommand';
import { IntentsService } from '@core/services/IntentsService';
import { $console } from '@core/utils/$console';

export function CIntents(): ICommand {
    return {
        command: 'intents',
        description: ['List pending transaction intents'],
        subcommands: [
            {
                command: 'group',
                description: ['Group pending transactions in execution order'],
                api: { method: 'post' },
                params: {
                    '--keys': { description: 'Comma-separated intent keys in execution order', required: true, type: 'string' },
                    '--json': { description: 'Print the group as JSON' }
                },
                async process(_args, params) {
                    const keys = params.keys.split(',').map(key => key.trim());
                    const group = await new IntentsService().groupIntents(keys);
                    $console.result(group);
                    return group;
                }
            },
            {
                command: 'list',
                description: ['List all pending transaction intents'],
                api: { method: 'get' },
                params: {
                    '--json': { description: 'Print intents as JSON' }
                },
                async process() {
                    const intents = await new IntentsService().getIntents();
                    $console.result(intents);
                    return intents;
                }
            }
        ],
        async process() {
            const intents = await new IntentsService().getIntents();
            $console.result(intents);
            return intents;
        }
    };
}

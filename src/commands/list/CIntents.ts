import { ICommand } from '../ICommand';
import { IntentsService } from '@core/services/IntentsService';
import { $console } from '@core/utils/$console';

export function CIntents(): ICommand {
    return {
        command: 'intents',
        description: ['List pending transaction intents'],
        subcommands: [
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

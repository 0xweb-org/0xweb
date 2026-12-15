import { ICommand } from '../ICommand';
import { IntentsService } from '@core/services/IntentsService';
import { $console } from '@core/utils/$console';

export function CIntent(): ICommand {
    return {
        command: 'intent',
        description: ['View, submit, or remove a transaction intent'],
        arguments: [{ name: 'key', description: 'Intent key', required: true }],
        subcommands: [
            {
                command: 'view',
                description: ['View a pending transaction intent'],
                example: '0xweb intent <key> view --json',
                api: { method: 'get' },
                params: { '--json': { description: 'Print the intent as JSON' } },
                async process([key]) {
                    const intent = await new IntentsService().getIntent(key);
                    $console.result(intent);
                    return intent;
                }
            },
            {
                command: 'submit',
                description: ['Record a submitted transaction hash or mined receipt for an intent'],
                example: '0xweb intent <key> submit --transactionHash 0x... --json',
                api: { method: 'post' },
                params: {
                    '--transactionHash': { description: 'Submitted transaction hash', type: 'hex' },
                    '--receipt': { description: 'Mined transaction receipt (JSON object; JSON string on the CLI)', type: 'object' },
                    '--json': { description: 'Print the submitted intent key as JSON' }
                },
                async prepare(_args, params) {
                    if (typeof params.receipt === 'string') {
                        try {
                            params.receipt = JSON.parse(params.receipt);
                        } catch {
                            throw new Error('Receipt must be valid JSON');
                        }
                    }
                },
                async process([key], params) {
                    await new IntentsService().submitIntent({ ...params, key });
                    const result = { key };
                    $console.result(result);
                    return result;
                }
            },
            {
                command: 'remove',
                description: ['Remove an intent from the pending submission queue'],
                example: '0xweb intent <key> remove --json',
                api: { method: 'post' },
                params: { '--json': { description: 'Print the removed intent key as JSON' } },
                async process([key]) {
                    await new IntentsService().removeIntent(key);
                    const result = { key };
                    $console.result(result);
                    return result;
                }
            }
        ],
        async process() {
            throw new Error('Usage: 0xweb intent <key> <view|submit|remove>');
        }
    };
}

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
                description: ['Record submission progress, a direct transaction hash, or an execution receipt'],
                example: '0xweb intent <key> submit --transactionHash 0x... --json',
                api: { method: 'post' },
                params: {
                    '--submission': { description: 'Submission snapshot with action, status, account and Safe or timelock identifiers', type: 'object' },
                    '--childKey': { description: 'Next child transaction in a sequential EOA group', type: 'string' },
                    '--directSender': { description: 'Explicit wallet sender override for a pending single transaction', type: 'string' },
                    '--transactionHash': { description: 'Submitted transaction hash', type: 'hex' },
                    '--receipt': { description: 'Mined transaction receipt (JSON object; JSON string on the CLI)', type: 'object' },
                    '--json': { description: 'Print the submitted intent key as JSON' }
                },
                async prepare(_args, params) {
                    for (const field of ['receipt', 'submission']) {
                        if (typeof params[field] === 'string') {
                            try {
                                params[field] = JSON.parse(params[field]);
                            } catch {
                                throw new Error(`${field} must be valid JSON`);
                            }
                        }
                    }
                },
                async process([key], params) {
                    const group = await new IntentsService().submitIntent({ ...params, key });
                    const result = group ? { key, group } : { key };
                    $console.result(result);
                    return result;
                }
            },
            {
                command: 'append',
                description: ['Append a contract call to a pending intent, promoting a single transaction to a batch'],
                api: { method: 'post' },
                params: {
                    '--call': { description: 'Contract call or ordered array of calls with chainId, to, data, value in wei and function ABI', type: 'object', required: true }
                },
                async process([key], params) {
                    const call = typeof params.call === 'string' ? JSON.parse(params.call) : params.call;
                    return new IntentsService().appendCall(key, call);
                }
            },
            {
                command: 'save',
                description: ['Save the sender and timelock settings of a pending intent'],
                api: { method: 'post' },
                params: {
                    '--intent': { description: 'Pending intent model', type: 'object', required: true },
                    '--previous': { description: 'Previously saved settings', type: 'object' }
                },
                async process([key], params) {
                    const intent = typeof params.intent === 'string' ? JSON.parse(params.intent) : params.intent;
                    const previous = typeof params.previous === 'string' ? JSON.parse(params.previous) : params.previous;
                    return new IntentsService().save(key, intent, previous);
                }
            },
            {
                command: 'edit',
                description: ['Update the arguments of a pending contract call'],
                api: { method: 'post' },
                params: {
                    '--edit': { description: 'callKey, originalData and ordered values as strings', type: 'object', required: true }
                },
                async process([key], params) {
                    const edit = typeof params.edit === 'string' ? JSON.parse(params.edit) : params.edit;
                    return new IntentsService().updateArguments(key, edit);
                }
            },
            {
                command: 'reorder',
                description: ['Update the order of pending calls. Omitted calls return to the intent list.'],
                api: { method: 'post' },
                params: {
                    '--keys': { description: 'Ordered comma-separated child keys', type: 'string', required: true }
                },
                async process([key], params) {
                    return new IntentsService().updateGroup(key, params.keys.split(',').map(id => id.trim()));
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
            throw new Error('Usage: 0xweb intent <key> <view|submit|append|save|edit|reorder|remove>');
        }
    };
}

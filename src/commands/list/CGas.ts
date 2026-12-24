import { $console } from '@core/utils/$console';
import { $validate } from '@core/utils/$validate';
import { $bigint } from '@dequanto/utils/$bigint';
import { GasService } from '@core/services/GasService';
import { ICommand } from '../ICommand';

export function CGas(): ICommand {
    const commonParams: ICommand['params'] = {
        '--json': { description: 'Print the result as JSON' },
        '-c, --chain': {
            description: 'Default: eth. Available: ' + $validate.platforms().join(', '),
            default: 'eth'
        }
    };
    return {
        command: 'gas',
        description: ['Query gas prices or estimate transaction gas usage'],
        subcommands: [
            {
                command: 'price',
                description: ['Show gas price, latest block base fee, and suggested priority fee. JSON values are decimal strings in wei; unavailable fees are null.'],
                api: { method: 'get' },
                params: { ...commonParams },
                async process(args, params, app) {
                    const result = await new GasService(app).getPrice();
                    if (!$console.isJsonOnly() && app.config?.env !== 'api') {
                        const format = (value: string | null) => value == null
                            ? 'Unavailable'
                            : $bigint.toGweiFromWei(BigInt(value)).toString() + ' gwei';
                        $console.table([
                            ['Chain', result.chain],
                            ['Price', format(result.price)],
                            ['Base', format(result.base)],
                            ['Priority', format(result.priority)],
                        ]);
                    }
                    return result;
                }
            },
            {
                command: 'estimate',
                description: ['Estimate gas units for an unsigned transaction without submitting it. The gas result is a decimal string.'],
                api: { method: 'post' },
                params: {
                    ...commonParams,
                    '--from': { description: 'Sender address', type: 'address', required: true },
                    '--to': { description: 'Target address', type: 'address', required: true },
                    '--data': { description: 'Hex-encoded calldata; use 0x for an empty payload', type: 'hex', required: true },
                    '--value': { description: 'Native currency value in wei', type: 'string' },
                },
                async process(args, params, app) {
                    const result = await new GasService(app).estimate(params);
                    if (!$console.isJsonOnly() && app.config?.env !== 'api') {
                        $console.table([['Chain', result.chain], ['Gas', result.gas]]);
                    }
                    return result;
                }
            }
        ],
        async process() {
            throw new Error('Choose a gas subcommand: price or estimate');
        }
    };
}

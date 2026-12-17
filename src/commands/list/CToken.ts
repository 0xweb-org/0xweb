import { $require } from '@dequanto/utils/$require';
import di from 'a-di';
import { ICommand } from '../ICommand';
import { $validate } from '@core/utils/$validate';
import { App } from '@core/app/App';
import { $console } from '@core/utils/$console';
import { $is } from '@dequanto/utils/$is';
import { IToken } from '@dequanto/models/IToken';
import { TokenPriceService } from '@dequanto/tokens/TokenPriceService';


export function CToken() {
    return <ICommand>{
        command: 'token',

        description: [
            'Get token information'
        ],
        subcommands: [
            {
                command: 'price',
                api: { method: 'get' },
                example: '0xweb token price ETH -b <blockNumber>',
                description: [
                    'Get the price of a token'
                ],
                arguments: [
                    {
                        name: 'token',
                        description: 'Token symbol or address',
                        required: true,
                    }
                ],
                params: {
                    '-c, --chain': { description: 'Chain to query', default: 'eth' },
                    '-b, --block': {
                        description: 'Block number to query. Default: latest',
                        type: 'number',
                        validate: value => $require.True(Number.isSafeInteger(value) && value >= 0, 'Block must be a non-negative safe integer')
                    }
                },
                async process(args: string[], params: any, app: App) {
                    let chainTools = $require.notNull(app?.chain, `Chain not initialized`);
                    let [tokenMix] = args;

                    $console.toast(`Loading token ${tokenMix}`);
                    let token = await chainTools.tokens.getToken(tokenMix, true);
                    if (token == null && $is.Address(tokenMix)) {
                        token = <IToken>{
                            address: tokenMix,
                            decimals: 18,
                            platform: chainTools.client.platform,
                        };
                    }
                    if (token == null) {
                        throw new Error(`Token ${tokenMix} not found`);
                    }

                    $console.toast(`Loading price`);
                    let service = di.resolve(TokenPriceService, chainTools.client, chainTools.explorer);
                    let priceData = await service.getPrice(token, {
                        block: params.block,
                    });

                    let result = {
                        chain: chainTools.client.platform,
                        token,
                        ...priceData,
                        error: priceData.error ? {
                            name: priceData.error.name,
                            message: priceData.error.message
                        } : undefined,
                    };
                    if (app.isJsonOnly()) {
                        return result;
                    }
                    $console.table([
                        ['Symbol', token.symbol ?? ''],
                        ['Address', token.address],
                        ['Decimals', token.decimals?.toString() ?? ''],
                        ['Price', priceData.error?.message ?? `green<${priceData.price}>`]
                    ]);
                    return result;
                }
            },

        ],
        params: {
            '--json': { description: 'Print token information as JSON' },
            '-c, --chain': {
                description: `Default: eth. Available: ${$validate.platforms().join(', ')}`,
                default: 'eth',
                oneOf: $validate.platforms()
            }
        },

        async process(args: string[], params, app: App) {
            console.warn(`Command for an "token" not found: ${args[0]}. Call "0xweb token --help" to view the list of commands`);
        }
    }
};

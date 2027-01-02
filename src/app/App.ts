import di from 'a-di';
import AppConfig from 'appcfg'
import { ChainConfig } from '@core/utils/ChainConfig';
import { CommandsHandler } from '../commands/CommandsHandler';
import { CVersion } from '../commands/list/CVersion';
import { CInstall } from '../commands/list/CInstall';
import { CConfig } from '../commands/list/CConfig';
import { CHelp } from '../commands/list/CHelp';
import { CAccounts } from '../commands/list/CAccounts';
import { CIntents } from '../commands/list/CIntents';
import { CActions } from '../commands/list/CActions';
import { CApps } from '../commands/list/CApps';
import { CIntent } from '../commands/list/CIntent';
import { $cli } from '@core/utils/$cli';
import { CBlock } from '../commands/list/CBlock';
import { IPlatformTools, PlatformFactory } from '@dequanto/chains/PlatformFactory';
import { CAccount } from '../commands/list/CAccount';
import { $console } from '@core/utils/$console';
import { CReset } from '../commands/list/CReset';
import { CContract } from '../commands/list/CContract';
import { CInit } from '../commands/list/CInit';
import { CToken } from '../commands/list/CToken';
import { CGas } from '../commands/list/CGas';
import { CSafe } from '@core/commands/list/CSafe';
import { TAddress } from '@dequanto/models/TAddress';
import { CTransfer } from '@core/commands/list/CTransfer';
import { $color_options } from '@dequanto/utils/$color';
import { CTokens } from '@core/commands/list/CTokens';
import { IAccount } from '@dequanto/models/TAccount';
import { CTx } from '@core/commands/list/CTx';
import { IWeb3EndpointOptions } from '@dequanto/clients/interfaces/IWeb3EndpointOptions';
import { CInfo } from '@core/commands/list/CInfo';
import { TPlatform } from '@dequanto/models/TPlatform';
import { CRestore } from '@core/commands/list/CRestore';
import { CHardhat } from '@core/commands/list/CHardhat';
import { CRpc } from '@core/commands/list/CRpc';
import { $logger, ELogLevel } from '@dequanto/utils/$logger';
import { CSolidity } from '@core/commands/list/CSolidity';
import { CTools } from '@core/commands/list/CTools';
import { CNs } from '@core/commands/list/CNs';
import { Web3Client } from '@dequanto/clients/Web3Client';
import { ChainAccountService } from '@dequanto/ChainAccountService';
import { TokenService } from '@dequanto/tokens/TokenService';
import { TokenTransferService } from '@dequanto/tokens/TokenTransferService';
import { TokensService } from '@dequanto/tokens/TokensService';
import { AccountsService } from '@core/services/AccountsService';
import { BlockchainExplorerFactory } from '@dequanto/explorer/BlockchainExplorerFactory';
import { CServer } from '@core/commands/list/CServer';
import { IConfigData } from '@dequanto/config/interface/IConfigData';
import { TAppProcessResult } from './types';
import { CAbi } from '@core/commands/list/CAbi';
import { CDeployment } from '@core/commands/list/CDeployment';
import { CAuth } from '@core/commands/list/CAuth';
import { WebIntentHandler } from '@core/tx/WebIntentHandler';
import { File } from 'atma-io';


declare const global;

export class App {
    commands = new CommandsHandler();
    configSource: Record<string, any> = { isLocal: $cli.isLocal({}) };
    env: 'cli' | 'api' = 'cli';
    config: AppConfig & IConfigData;

    chain?: IPlatformTools

    constructor() {
        if (global.app instanceof App === false) {
            global.app = this;
        } else {
            this.config = global.app.config;
            this.chain = global.app.chain;
        }
    }

    async execute (argv?: string[]): Promise<TAppProcessResult> {
        if (argv?.length > 0) {
            $cli.setParams(argv);
        }

        const jsonOnly = $cli.getParamValue('--json') || $cli.getParamValue('--stream');

        if ($cli.getParamValue('--color') === 'none' || jsonOnly) {
            $color_options({ type: 'none' });
        }
        if ($cli.getParamValue('--silent') || jsonOnly) {
            $logger.config({ level: ELogLevel.ERROR })
        }
        $console.setMode(this.env, Boolean(jsonOnly));

        let { params: cliParams, args: cliArgs } = $cli.parse();

        $console.toast('Loading config');
        const publicServer = cliArgs[0] === 'server' && cliArgs[1] === 'start' && cliParams.public;
        let defaults = publicServer ? null : await AccountsService.getSession(cliParams);
        if (defaults != null) {
            for (let key in defaults) {
                if (key in cliParams === false) {
                    cliParams[key] = defaults[key];
                }
            }
        }
        cliParams.isLocal = $cli.isLocal(cliParams);
        this.configSource = { isLocal: cliParams.isLocal };

        File.registerExtensions({
            yml: [
                'atma-io-middleware-yml:read',
                'atma-io-middleware-yml:write'
            ]
        }, false);

        this.config = await ChainConfig.fetch(cliParams);

        this
            .commands
            .register(CInstall())
            .register(CRestore())
            .register(CInit())
            .register(CContract())
            .register(CAccounts())
            .register(CIntents())
            .register(CActions())
            .register(CApps())
            .register(CIntent())
            .register(CAccount())
            .register(CAuth())
            .register(CSafe())
            .register(CToken())
            .register(CTokens())
            .register(CTransfer())
            .register(CTx())
            .register(CHardhat())
            .register(CBlock())
            .register(CGas())
            .register(CRpc())
            .register(CNs())
            .register(CConfig())
            .register(CSolidity())
            .register(CTools())
            .register(CDeployment())
            .register(CAbi())
            .register(CServer())
            .register(CVersion)
            .register(CReset())
            .register(CInfo())
            .register(CHelp())
            ;

        // Register the browser callback without starting a server until an intent is created.
        if (!publicServer) {
            new WebIntentHandler(this).listen();
        }

        let { command, params, args, paramsDefinition } = await this.commands.findCommand(cliArgs, cliParams);

        let platform = $cli.getParamValue('-c, --chain', params);
        if (platform) {
            let opts = <IWeb3EndpointOptions> {};
            let endpoint = $cli.getParamValue('--endpoint,--endpoints', params);
            if (endpoint) {
                let urls = endpoint.split(/[,;]/).map(x => x.trim()).filter(Boolean);
                opts.endpoints = urls.map(x => ({ url: x }));
            }

            this.chain = await di
                .resolve(PlatformFactory)
                .get(platform as TPlatform, opts);
        }

        $console.toast(`Process command gray<${ command.command }>`);

        let result = await command.process(args, params, this);
        if (typeof result?.[Symbol.asyncIterator] === 'function') {
            for await (const item of result) {
                const line = JSON.stringify(item, (_, value) => typeof value === 'bigint' ? value.toString() : value);
                if (!process.stdout.write(line + '\n')) {
                    await new Promise<void>(resolve => process.stdout.once('drain', resolve));
                }
            }
            return;
        }
        if (jsonOnly) {
            $console.json(result);
        }

        // flush all caches on exit
        //- await memd.Cache.flushAllAsync();
        return result;
    }

    async runFromCli () {
        try {
            let result = await this.execute();
            if (result?.status === 'wait') {
                // do not exit on long running commands
                return;
            }
            process.exit(0);
        } catch (error) {
            $console.error(`red<${error.message}>`);

            let stack = error.stack.split('\n').slice(1).join('\n');
            $console.error(`gray<${stack}>`);
            process.exit(1);
        }
    }

    async getAccount <T extends IAccount = IAccount> (mix: TAddress | string): Promise<T> {
        //let accounts = di.resolve(AccountsService, app.config);
        let account = await this.chain.accounts.get(mix);
        return account as T;
    }

    async ensureChain (platform: TPlatform) {
        if (this.chain == null) {
            this.chain =  await di
                .resolve(PlatformFactory)
                .get(platform);
        }
    }
    async setChain (client: Web3Client): Promise<this> {
        const explorer = BlockchainExplorerFactory.get(client.platform);
        this.chain = {
            platform: client.network,
            client,
            tokens: new TokensService(client.network, explorer),
            token: new TokenService(client),
            explorer: explorer,
            accounts: new ChainAccountService(),
            transfer: new TokenTransferService(client),
        };
        return this;
    }

    isJsonOnly () {
        return $console.isJsonOnly() || this.env === 'api';
    }
}

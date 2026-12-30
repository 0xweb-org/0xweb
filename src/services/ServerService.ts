import alot from 'alot';
import { Config } from '@dequanto/config/Config';
import memd from 'memd';
import { env } from 'atma-io';
import { Application, HttpResponse, HttpService, middleware } from 'atma-server';
import type { App } from '../app/App';
import { ICommand } from '@core/commands/ICommand';
import { $command } from '@core/commands/utils/$command';

import { CVersion } from '@core/commands/list/CVersion';
import { CToken } from '@core/commands/list/CToken';
import { CTokens } from '@core/commands/list/CTokens';
import { CInfo } from '@core/commands/list/CInfo';
import { CDeployment } from '@core/commands/list/CDeployment';
import { CNs } from '@core/commands/list/CNs';
import { CConfig } from '@core/commands/list/CConfig';
import { CGas } from '@core/commands/list/CGas';
import { CHardhat } from '@core/commands/list/CHardhat';
import { CAbi } from '@core/commands/list/CAbi';
import { CRpc } from '@core/commands/list/CRpc';
import { CContract } from '@core/commands/list/CContract';
import { CTx } from '@core/commands/list/CTx';
import { CBlock } from '@core/commands/list/CBlock';
import { CAuth } from '@core/commands/list/CAuth';
import { CAccount } from '@core/commands/list/CAccount';
import { CAccounts } from '@core/commands/list/CAccounts';
import { CSafe } from '@core/commands/list/CSafe';
import { CIntents } from '@core/commands/list/CIntents';
import { CIntentTemplates } from '@core/commands/list/CIntentTemplates';
import { CIntent } from '@core/commands/list/CIntent';
import { ServerCommandExecutor } from './ServerCommandExecutor';
import { McpFactory } from './McpFactory';
import { OpenApiFactory } from './OpenApiFactory';
import type { THttpServiceDefinition } from 'atma-server/HttpService/types';
import { createServer } from 'net';
import type { ServerResponse } from 'http';
import { $console } from '@core/utils/$console';


const PORT_DEFAULT = 3000;

export class ServerService {

    server: Application | undefined;

    constructor(public app: App) {

    }

    @memd.deco.memoize({ perInstance: true })
    async createServer(params?: { dev?: boolean }) {

        // Programmatic callers may supply an App that has not run the CLI startup.
        this.app.config ??= await Config.fetch(this.app.configSource);
        const debug = Boolean(params?.dev ?? false);
        this.server = await Application.create({
            configs: null,
            //debug: true, //Boolean(params?.dev ?? false),
            config: {
                debug,
                serializer: {
                    json: {
                        formatted: true
                    }
                },
                rewriteRules: [
                    {
                        rule: `^/(contracts|contract|tx|devbook|intents|intent|accounts)(?:/[^?]*)?(?=[?]|$) ${debug ? '/index.dev.html' : '/'}`,
                        conditions: [],
                    },
                    // {
                    //     rule: debug
                    //         ? '^/(\\w+)/tx/(\\w+) /index.dev.html'
                    //         : '^/(\\w+)/tx/(\\w+) /',
                    //     conditions: null,
                    // },
                    {
                        rule: debug
                            ? '^/$ /index.dev.html'
                            : '^/$ /',
                        conditions: [],
                    }
                ]
            },

        });

        const api = ServerCommands.toService(
            createServerCommands(),
            this.app
        )
        await this.server.handlers.registerService('^/api', api);

        const mcp = new McpFactory(
            createServerCommands(),
            this.app
        );
        this.server.handlers.registerHandler('/mcp', { controller: mcp.createHandler() }, null);
        return this.server;
    }

    async start(params: {
        port: number,
        dev: boolean
    }) {
        let basePath = env.applicationDir.toDir();
        if (/0xweb\/?$/.test(basePath) === false) {
            basePath = env.currentDir.toDir();
        }
        let server = await this.createServer({ dev: params.dev });
        await server
            .processor({
                middleware: [
                    middleware.bodyJson(),
                ],
                after: [
                    middleware.static({
                        base: basePath
                    })
                ]
            })
            .listen(params.port);
    }

    async ensure (params: {
        port?: number,
        dev?: boolean
    }) {
        const port = params.port ?? await this.app.config.$get('port') ?? PORT_DEFAULT;

        const available = await new Promise<boolean>((resolve, reject) => {
            const probe = createServer();
            probe.once('error', (error: NodeJS.ErrnoException) => {
                if (error.code === 'EADDRINUSE') {
                    resolve(false);
                    return;
                }
                reject(error);
            });
            probe.listen(port, '127.0.0.1', () => {
                probe.close(error => error ? reject(error) : resolve(true));
            });
        });
        if (available) {
            await this.start({ port, dev: params.dev ?? false });
            return {
                launched: true,
                port
            };
        }

        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 5_000);
        try {
            const response = await fetch(`http://127.0.0.1:${port}/api/version`, {
                signal: controller.signal,
                redirect: 'error'
            });
            const version = response.ok ? await response.json() : null;
            if (version?.name !== '0xweb' || typeof version.version !== 'string' || version.version.length === 0) {
                throw new Error('Invalid 0xweb version response');
            }
        } catch {
            throw new Error(`Port ${port} is busy: the service did not respond as a 0xweb server`);
        } finally {
            clearTimeout(timeout);
        }
        $console.log(`0xweb server is already running at port ${port}`);
        return {
            launched: false,
            port
        };
    }
}



namespace ServerCommands {
    export function toService(commands: ICommand[], app: App) {
        let routes = alot(commands).mapMany(command => {
            return getRoutes('', command);
        }).toArray();

        let apiRoutes = routes.flatMap(route => route.command.api == null ? [] : [{ ...route, api: route.command.api }]);
        let definition = alot(apiRoutes)
            .toDictionary(x => {
                return `$${x.api.method ?? 'get'} ${x.path}`;
            }, x => {
                return {
                    meta: {
                        origins: '*'
                    },
                    process: wrapProcessor(x.api.process ?? x.command.process, app, x.command)
                };
            });

        const document = OpenApiFactory.create(apiRoutes);
        definition['$get /discovery'] = {
            meta: { origins: '*' },
            async process() {
                return new HttpResponse({ content: document, mimeType: 'application/json; charset=utf-8' });
            },
        };
        return HttpService(definition as any as THttpServiceDefinition);
    }

    function wrapProcessor(
        process: ICommand['process'],
        appFromCli: App,
        command: ICommand
    ) {
        return async function (req: { body?: Record<string, any> }, res: ServerResponse, params: Record<string, any>) {

            let cliArgs = [];
            const cliParams = { ...params, ...req.body };
            for (const key of Object.keys(params)) {
                let index = /^cliArg(?<i>\d+)$/.exec(key);
                if (index) {
                    cliArgs[Number(index[1])] = decodeURIComponent(params[key]);
                    continue;
                }
                let named = command.arguments?.findIndex(x => x.name === key) ?? -1;
                if (named > -1) {
                    cliArgs[named] = command.arguments![named].query ? params[key] : decodeURIComponent(params[key]);
                    continue;
                }
            }

            const controller = new AbortController();
            const abort = () => controller.abort();
            res.once('close', abort);
            let result;
            try {
                result = await ServerCommandExecutor.execute(command, cliArgs, cliParams, appFromCli, process, undefined, {
                    signal: controller.signal,
                    send: async items => {
                        // This request owns the response. Skip atma-server's buffered send.
                        this.send = () => {};
                        await sendStream(res, items, controller.signal);
                    }
                });
            } catch (error) {
                if (controller.signal.aborted) {
                    this.send = () => {};
                    return;
                }
                if (!res.headersSent) {
                    throw error;
                }
                res.end(JSON.stringify({ type: 'error', message: error.message }) + '\n');
                return;
            } finally {
                res.off('close', abort);
            }
            if (res.writableEnded) {
                return;
            }
            return new HttpResponse({
                content: JSON.stringify(result, (_key, value) => typeof value === 'bigint' ? value.toString() : value),
                mimeType: 'application/json; charset=utf-8'
            });
        }
    }

    async function sendStream(res: ServerResponse, items: AsyncIterable<unknown>, signal: AbortSignal) {
        res.writeHead(200, {
            'Content-Type': 'application/x-ndjson; charset=utf-8',
            'Cache-Control': 'no-store, no-transform',
            'X-Accel-Buffering': 'no',
            'Access-Control-Allow-Origin': '*'
        });
        res.flushHeaders();
        for await (const item of items) {
            signal.throwIfAborted();
            const line = JSON.stringify(item, (_, value) => typeof value === 'bigint' ? value.toString() : value);
            await new Promise<void>((resolve, reject) => {
                res.write(line + '\n', error => error ? reject(error) : resolve());
            });
        }
        res.end();
    }

    function getRoutes(path: string, command: ICommand, parentArguments: ICommand['arguments'] = []): { path: string, command: ICommand }[] {
        if (command.api) {
            // HTTP can expose a narrower set of inputs than the CLI.
            const { method, process, ...overrides } = command.api;
            command = { ...command, ...overrides };
        }
        let aliases = $command.getAliases(command.command);
        let routes = alot(aliases).mapMany(({ name, isFlag }) => {

            let route = `${path}/${name}`;
            if (command.arguments) {
                for (let i = 0; i < command.arguments.length; i++) {
                    let arg = command.arguments[i];
                    if (arg.query) {
                        // Should be not the URI segment, but the query parameter
                        continue;
                    }
                    let name = arg.name ?? `cliArg${i}`;
                    route += `/:${name}`;
                }
            }
            if (command.subcommands) {
                let subroutes = [];
                for (let sub of command.subcommands) {
                    subroutes.push(...getRoutes(route, sub, [...parentArguments, ...(command.arguments ?? [])]));
                }
                return subroutes;
            }
            return [{
                path: route,
                command: parentArguments.length
                    ? {
                        ...command,
                        arguments: [...parentArguments, ...(command.arguments ?? [])]
                    }
                    : command
            }];
        }).toArray() as { path: string, command: ICommand }[];

        //console.log('Routes', routes.map(x => x.path));
        return routes;
    }
}

function createServerCommands() {
    const safe = CSafe();
    safe.params = {};
    safe.subcommands = safe.subcommands.filter(command => command.command === 'wallet');
    const config = CConfig();
    const hardhat = CHardhat().find(command => command.command === 'hardhat');
    hardhat.subcommands = hardhat.subcommands.filter(command => ['simulate', 'simulate-batch', 'trace'].includes(command.command));

    // Opening a desktop editor is only available through the CLI.
    delete config.params!['-e, --edit'];

    return [
        CBlock(),
        CContract(),
        CAccounts(),
        safe,
        CIntents(),
        CIntentTemplates(),
        CIntent(),
        CAccount(),
        CRpc(),
        CAbi(),
        CTx(),
        CAuth(),
        CGas(),
        hardhat,
        config,
        CNs(),
        CDeployment(),
        CInfo(),
        CToken(),
        CTokens(),
        { ...CVersion, command: 'version' }
    ];
}

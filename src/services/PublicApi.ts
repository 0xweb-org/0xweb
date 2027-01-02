import { AppStreams } from '@core/models/AppStreams';
import { File } from 'atma-io';
import { $path } from '@core/utils/$path';
import type { IContractApp } from '@core/models/IContractApp';
import { ConfigDefaults } from '@dequanto/config/ConfigDefaults';
import { $command } from '@core/commands/utils/$command';
import type { ICommand } from '@core/commands/ICommand';
import type { IConfigData } from '@dequanto/config/interface/IConfigData';

// Public RPC URLs (including path and query keys) are deliberately browser-visible.
// Never serialize transport options, credentials, or the application's config object.
function browserConfig(config: Partial<IConfigData>) {
    const networks = { ...ConfigDefaults.web3, ...config.web3 };
    for (const chain of config.chains ?? []) {
        networks[chain.platform] ??= chain;
    }
    const web3 = Object.fromEntries(Object.entries(networks)
        .filter(([platform]) => platform !== 'hardhat' && !platform.startsWith('hh:'))
        .map(([platform, network]) => {
            const { chainId, chainToken, aliases, endpoints } = { ...ConfigDefaults.web3[platform], ...network };
            const rpc = (endpoints ?? [])
                .filter(({ url }) => {
                    if (!url || !URL.canParse(url)) {
                        return false;
                    }
                    const endpoint = new URL(url);
                    return ['https:', 'wss:'].includes(endpoint.protocol) && !endpoint.username && !endpoint.password;
                })
                .map(({ url, rateLimit, batchLimit, blockRangeLimit, traceable, timeout, manual, safe, methods }) => ({
                    url, rateLimit, batchLimit, blockRangeLimit, traceable, timeout, manual, safe, methods
                }));
            return [platform, { chainId, chainToken, aliases, endpoints: rpc }];
        }));
    return { public: true, web3 };
}

const routes = new Map<string, string[]>([
    ['/version', []],
    ['/config', []],
    ['/actions', []],
    ['/apps', []],
    ['/abi/standards', []],
    ['/abi/standard', []],
    ['/abi/get', ['chain', 'contracts']],
    ['/c/list', ['chain']],
    ['/c/creation', ['chain']],
    ['/c/info', ['chain']],
    ['/c/abi', ['chain']],
    ['/c/read', ['chain', 'block']],
    ['/c/timeline', ['chain', 'from', 'to', 'interval']],
    ['/c/vars', ['chain']],
    ['/c/var', ['chain', 'block']],
    ['/c/var-timeline', ['chain', 'from', 'to', 'interval']],
    ['/c/events-parsed', ['chain', 'from', 'to', 'abi', 'event', 'params', 'cursor', 'max', 'stream']],
    ['/c/events-summary', ['chain', 'from', 'to', 'abi', 'event', 'params', 'values', 'interval', 'stream']],
    ['/rpc/eth_getCode', ['chain', 'arg0', 'arg1']],
    ['/gas/price', ['chain']],
    ['/gas/estimate', ['chain', 'from', 'to', 'data', 'value']],
    ['/token/price', ['chain', 'block']],
    ['/hardhat/simulate', ['chain', 'from', 'to', 'data', 'value', 'block', 'raw']],
    ['/hardhat/trace', ['chain', 'from', 'to', 'data', 'value', 'block']],
    ['/hardhat/simulate-batch', ['chain', 'from', 'batch', 'trace']]
]);

function routeKey(path: string) {
    return path.split('/:')[0].replace(/^\/contract\//, '/c/');
}

export class PublicApi {
    readonly config: ReturnType<typeof browserConfig>;
    private active = 0;
    private expensive = 0;
    private started = Date.now();
    private requests = 0;
    private jobs = 0;
    private appEvents: Set<string>;

    private isAppEvent(event: string | string[]) {
        if (!this.appEvents) {
            const apps = File.read<IContractApp<string>[]>($path.resolve('/data/apps.json'));
            this.appEvents = new Set(apps.flatMap(app => AppStreams.signatures(app)));
        }
        const signatures = Array.isArray(event) ? event : [event];
        return signatures.length > 0 && signatures.length <= this.appEvents.size
            && signatures.every(signature => this.appEvents.has(signature));
    }

    constructor(config: Partial<IConfigData>) {
        this.config = browserConfig(config);
    }

    // Keep the address book's bytecode check independent of the generic RPC relay.
    commands(): ICommand[] {
        return [{
            command: 'config',
            description: ['Browser network configuration'],
            api: {},
            params: {},
            process: async () => this.config
        }, {
            command: 'rpc/eth_getCode',
            description: ['Check contract bytecode at the latest block'],
            api: {},
            params: {
                '--chain': { description: 'Network', required: true },
                '--arg0': { description: 'Contract address', type: 'address', required: true },
                '--arg1': { description: 'Block', oneOf: ['latest'] }
            },
            process: async (_, params, app) => app.chain.client.getCode(params.arg0)
        }];
    }

    restrict(path: string, command: ICommand): ICommand | null {
        const fields = routes.get(routeKey(path));
        if (!fields || !command.api) {
            return null;
        }
        // Expose only the accepted canonical flags in validation and discovery.
        const params: ICommand['params'] = {};
        for (const [flags, def] of Object.entries(command.params ?? {})) {
            const name = $command.getAliases(flags).at(-1).name;
            if (fields.includes(name)) {
                params['--' + name] = def;
            }
        }
        return { ...command, params };
    }

    // Shared process budgets also bound work behind a reverse proxy.
    acquire(path: string) {
        const expensive = /^\/(hardhat\/|c\/(events-|timeline|var-timeline))/.test(routeKey(path));
        if (Date.now() - this.started >= 60_000) {
            this.started = Date.now();
            this.requests = this.jobs = 0;
        }
        if (this.active >= 16 || this.requests >= 300 || expensive && (this.expensive >= 2 || this.jobs >= 30)) {
            return null;
        }
        this.requests++;
        this.active++;
        if (expensive) {
            this.expensive++;
            this.jobs++;
        }
        return () => {
            this.active--;
            if (expensive) {
                this.expensive--;
            }
        };
    }

    validate(path: string, args: string[], params: Record<string, any>, command: ICommand) {
        const key = routeKey(path);
        const fields = routes.get(key);
        const positional = command.arguments?.map((arg, i) => arg.name ?? 'cliArg' + i) ?? [];
        for (const name of Object.keys(params)) {
            if (positional.includes(name) || fields.includes(name)) {
                continue;
            }
            if ((key === '/c/read' || key === '/c/timeline') && /^arg\d{1,2}$/.test(name)) {
                continue;
            }
            return 'Unsupported public API parameter';
        }
        if (params.chain != null && (typeof params.chain !== 'string' || !Object.hasOwn(this.config.web3, params.chain))) {
            return 'Unsupported public chain';
        }
        if (key.startsWith('/c/') && key !== '/c/list' && !/^[\w-]+(?:\/[\w-]+)*$/.test(args[0] ?? '')) {
            return 'Invalid contract identifier';
        }
        if (key === '/token/price' && !/^(?:[a-z0-9]{1,16}|0x[0-9a-f]{40})$/i.test(args[0] ?? '')) {
            return 'Invalid token';
        }
        if (key === '/abi/get' && (typeof params.contracts !== 'string' || params.contracts.split(';').length > 20)) {
            return 'Request up to 20 contract ABIs at once';
        }
        if (key === '/hardhat/simulate-batch') {
            const calls = params.batch?.calls;
            if (!Array.isArray(calls) || calls.length < 1 || calls.length > 10) {
                return 'Provide between 1 and 10 calls';
            }
        }
        if (key.startsWith('/c/events-')) {
            const parsed = key === '/c/events-parsed';
            const streaming = parsed && params.stream != null && params.stream !== false;
            if (streaming) {
                if (params.stream !== true || params.max != null || params.cursor != null || !this.isAppEvent(params.event)) {
                    return 'Stream a declared app event without pagination';
                }
                if (params.to == null) {
                    return /^\d+$/.test(String(params.from)) && Number.isSafeInteger(Number(params.from))
                        ? null : 'Provide a decimal start block or both ISO dates';
                }
            }
            const span = Date.parse(params.to) - Date.parse(params.from);
            if (!Number.isFinite(span) || span < 0) {
                return 'Provide a valid event range';
            }
            if (streaming) {
                return null;
            }
            if (span > 31 * 86_400_000) {
                return 'Provide an event range of up to 31 days';
            }
            if (parsed) {
                const { blocks = 1_000, logs = 200 } = params.max ?? {};
                if (!Number.isInteger(blocks) || blocks < 1 || blocks > 1_000
                    || !Number.isInteger(logs) || logs < 1 || logs > 200) {
                    return 'Request up to 1,000 blocks and 200 logs per page';
                }
                params.max = { blocks, logs };
            }
        }
        return null;
    }
}

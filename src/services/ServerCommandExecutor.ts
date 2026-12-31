import { App } from '../app/App';
import { ICommand } from '@core/commands/ICommand';
import { $command } from '@core/commands/utils/$command';
import { AccountsService } from './AccountsService';
import { $console } from '@core/utils/$console';
import { $validate } from '@core/utils/$validate';
import { CommandTiming, CommandTimingResult } from './CommandTiming';

const reservedParams = new Set([
    'config-global', 'configGlobal', 'config-accounts', 'configAccounts',
    'session-account', 'sessionAccount',
]);

/** Shared, non-interactive execution for HTTP API and MCP commands. */
export class ServerCommandExecutor {
    static async execute(command: ICommand, cliArgs: any[], cliParams: Record<string, any>, appFromCli: App, process = command.process, onTiming?: (result: CommandTimingResult) => void, stream?: {
        signal: AbortSignal;
        send: (items: AsyncIterable<unknown>) => Promise<void>;
    }, publicApi = false) {
        const app = new App();
        app.env = 'api';
        $console.setMode(app.env);
        const timing = new CommandTiming(command.command, onTiming);
        let success = false;
        try {
            timing.start('session');
            // HTTP and MCP share the configuration source selected at startup.
            const { isLocal } = appFromCli.configSource;
            const mode = { isLocal, local: isLocal, global: !isLocal };
            cliParams = { ...this.sanitizeParams(cliParams), ...mode };
            const defaults = publicApi ? {} : await AccountsService.getSession(cliParams);
            timing.start('validation');
            cliParams = { ...defaults, ...cliParams };
            await command.prepare?.(cliArgs, cliParams);
            // HTTP requests must report missing input instead of prompting on stdin.
            for (let [flags, definition] of Object.entries(command.params ?? {})) {
                if (definition.required && definition.default == null
                    && !$command.getAliases(flags).some(alias => cliParams[alias.name] != null)
                    && cliParams[definition.fallback] == null
                    && !definition.requiredUnless?.some(key => cliParams[key] != null)) {
                    throw new Error(`Missing required parameter: ${flags}`);
                }
            }
            cliParams = await $command.getParams(cliParams, command.params ?? {});
            // Command aliases such as -g can map back to global during parsing.
            Object.assign(cliParams, mode);
            $validate.args(command, cliArgs);
            $validate.params(command, command.params ?? {}, cliParams);
            // ensureChain only initializes an empty chain. Reuse startup overrides
            // (including custom endpoints) only for the same platform.
            app.chain = cliParams.chain && cliParams.chain !== appFromCli.chain?.platform
                ? undefined
                : appFromCli.chain;
            timing.start('config');
            app.configSource = appFromCli.configSource;
            app.config = appFromCli.config;
            timing.start('chain');
            if (cliParams.chain) {
                await app.ensureChain(cliParams.chain);
            }
            timing.start('process');
            stream?.signal.throwIfAborted();
            const result = await process(cliArgs, cliParams, app, command, stream?.signal);
            if (typeof result?.[Symbol.asyncIterator] === 'function') {
                if (!stream) {
                    throw new Error('Streaming requires the HTTP API or CLI. Omit --stream for a JSON response.');
                }
                await stream.send(result);
                success = !stream.signal.aborted;
                return;
            }
            success = true;
            return result;
        } finally {
            timing.finish(success);
        }
    }

    private static sanitizeParams (value: any, nested = false): any {
        if (value == null || typeof value !== 'object') {
            return value;
        }
        if (Array.isArray(value)) {
            return value.map(item => this.sanitizeParams(item, true));
        }
        const clean: Record<string, any> = {};
        for (const [key, item] of Object.entries(value)) {
            // Nested data may contain legitimate fields named after command options.
            if (!nested && (reservedParams.has(key) || Object.hasOwn(Object.prototype, key))) {
                continue;
            }
            if (/(?:^|[.\[\]])(?:__proto__|constructor|prototype)(?:$|[.\[\]])/.test(key)) {
                continue;
            }
            clean[key] = this.sanitizeParams(item, true);
        }
        return clean;
    }
}

import { App } from '../app/App';
import { ICommand } from '@core/commands/ICommand';
import { $command } from '@core/commands/utils/$command';
import { Config } from '@dequanto/config/Config';
import { AccountsService } from './AccountsService';
import { $cli } from '@core/utils/$cli';
import { $validate } from '@core/utils/$validate';
import { CommandTiming, CommandTimingResult } from './CommandTiming';

/** Shared, non-interactive execution for HTTP API and MCP commands. */
export class ServerCommandExecutor {
    static async execute(command: ICommand, cliArgs: any[], cliParams: Record<string, any>, appFromCli: App, process = command.process, onTiming?: (result: CommandTimingResult) => void, stream?: {
        signal: AbortSignal;
        send: (items: AsyncIterable<unknown>) => Promise<void>;
    }) {
        const timing = new CommandTiming(command.command, onTiming);
        let success = false;
        try {
            timing.start('session');
            let defaults = await AccountsService.getSession(cliParams);
            timing.start('validation');
            cliParams = { ...defaults, ...cliParams };
            if ($cli.isLocal(cliParams)) {
                cliParams.isLocal = true;
            }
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
            $validate.args(command, cliArgs);
            $validate.params(command, command.params ?? {}, cliParams);
            let app = new App();
            // ensureChain only initializes an empty chain. Reuse startup overrides
            // (including custom endpoints) only for the same platform.
            app.chain = cliParams.chain && cliParams.chain !== appFromCli.chain?.platform
                ? undefined
                : appFromCli.chain;
            timing.start('config');
            app.config = await Config.fetch(cliParams);
            app.config.env = 'api';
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
}

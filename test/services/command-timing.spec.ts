import { UTest } from 'atma-utest';
import { ServerCommandExecutor } from '@core/services/ServerCommandExecutor';
import { AccountsService } from '@core/services/AccountsService';
import { Config } from '@dequanto/config/Config';
import { App } from '@core/app/App';
import { $promise } from '@dequanto/utils/$promise';
import { CommandTimingResult } from '@core/services/CommandTiming';

UTest.create({
    async 'timings include awaited processing and preserve results and errors'() {
        const getSession = AccountsService.getSession;
        const fetch = Config.fetch;
        AccountsService.getSession = async () => null;
        Config.fetch = async () => ({}) as any;
        try {
            let timing: CommandTimingResult;
            const result = { value: 'unchanged' };
            const command = {
                command: 'timing-test', description: [],
                async process() {
                    await $promise.wait(20);
                    return result;
                }
            };
            eq_(await ServerCommandExecutor.execute(command, [], {}, new App(), undefined, value => timing = value), result);
            eq_(timing.success, true);
            deepEq_(Object.keys(timing.stages), ['session', 'validation', 'config', 'chain', 'process']);
            gt_(timing.stages.process, 10);
            gte_(timing.total, timing.stages.process);
            const failure = new Error('test failure');
            const { error } = await $promise.caught(ServerCommandExecutor.execute(command, [], {}, new App(), async () => {
                throw failure;
            }, value => timing = value));
            eq_(error, failure);
            eq_(timing.success, false);
            eq_(timing.command, 'timing-test');
            const invalid = { ...command, params: { '--required': { description: '', required: true } } };
            await $promise.caught(ServerCommandExecutor.execute(invalid, [], {}, new App(), undefined, value => timing = value));
            eq_(timing.success, false);
            deepEq_(Object.keys(timing.stages), ['session', 'validation']);
        } finally {
            AccountsService.getSession = getSession;
            Config.fetch = fetch;
        }
    }
});

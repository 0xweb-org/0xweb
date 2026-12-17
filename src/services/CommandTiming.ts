import { performance } from 'perf_hooks';

export interface CommandTimingResult {
    command: string;
    success: boolean;
    total: number;
    stages: Record<string, number>;
}

/** Timings only: never record arguments, credentials, RPC URLs or results. */
export class CommandTiming {
    private started = performance.now();
    private stageStarted = this.started;
    private stage: string;
    private stages: Record<string, number> = {};

    constructor(private command: string, private report?: (result: CommandTimingResult) => void) {}

    start(stage: string) {
        const now = performance.now();
        if (this.stage) {
            this.stages[this.stage] = now - this.stageStarted;
        }
        this.stage = stage;
        this.stageStarted = now;
    }

    finish(success: boolean) {
        this.start('done');
        const result = {
            command: this.command, success,
            total: performance.now() - this.started,
            stages: this.stages
        };
        if (this.report) {
            this.report(result);
        }
        if (process.env.OXWEB_COMMAND_TIMINGS === '1') {
            console.error('[command-timing] ' + JSON.stringify(result));
        }
    }
}

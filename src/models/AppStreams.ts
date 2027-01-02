import type { IContractApp } from './IContractApp';

export namespace AppStreams {
    export function signatures(app: Pick<IContractApp, 'streams'>): string[] {
        return [...new Set(app.streams.flatMap(stream => stream.pipes.flatMap(pipe => pipe.events)))];
    }
}

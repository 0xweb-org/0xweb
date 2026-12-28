import { $date } from '@dequanto/utils/$date';

export namespace UiDateRangeData {
    export function create(from?: Date, to = new Date()) {
        return {
            from: format(from ?? new Date(to.getTime() - $date.parseTimespan('7d'))),
            to: format(to)
        };
    }

    export function format(date: Date) {
        return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
    }
}

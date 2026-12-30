import { $logger } from '@dequanto/utils/$logger';

export namespace $console {

    let mode: 'cli' | 'json' | 'silent' = 'cli';

    export function setMode (env: 'cli' | 'api', jsonOnly = false) {
        mode = env === 'api' ? 'silent' : jsonOnly ? 'json' : 'cli';
    }

    export function setJsonOnly (jsonOnly: boolean) {
        setMode('cli', jsonOnly);
    }

    export function isJsonOnly () {
        return mode === 'json';
    }

    export function log(...args: any[]) {
        if (mode !== 'cli') {
            return;
        }
        $logger.log(...args)
    }
    export function result(...args: any[]) {
        if (mode !== 'cli') {
            return;
        }
        $logger.result(...args);
    }
    export function error(str: string | any) {
        $logger.error(str);
    }

    export function toast(str: string) {
        if (mode !== 'cli') {
            return;
        }
        $logger.toast(str);
    }

    export function table(arr: (string | number | bigint)[][]) {
        if (mode !== 'cli') {
            return;
        }
        return $logger.table(arr)
    }

    export function json (mix: any) {
        if (mode === 'silent') {
            return;
        }
        console.log(stringify(mix));
    }

    function stringify (mix: any) {
        if (mix == null) {
            return 'null';
        }
        if (typeof mix === 'object') {
            return JSON.stringify(mix, function (_key, value) {
                if (typeof value !== 'bigint') {
                    return value;
                }
                if (value < Number.MAX_SAFE_INTEGER) {
                    return Number(value);
                }
                return value.toString();
            }, '    ');
        }
        if (typeof mix === 'bigint') {
            if (mix < Number.MAX_SAFE_INTEGER) {
                return Number(mix);
            }
            return '"' + mix.toString() + '"';
        }
        return JSON.stringify(mix);
    }
}

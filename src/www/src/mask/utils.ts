import { $number } from '@dequanto/utils/$number';
import { $bigint } from '@dequanto/utils/$bigint';
import * as Formatter from 'atma-formatter';



let FormatDateUtil = {
    arguments: 'parsed',
    process (date: Date, pattern?) {
        if (date == null) {
            return '';
        }
        return Formatter.formatDate(date, pattern ?? 'dd Mm. HH:mm');
    }
};

export function registerUtils (lib: typeof mask) {

    lib.registerUtil('format', FormatDateUtil);
    lib.registerUtil('formatDate', FormatDateUtil);
    lib.registerUtil('formatPrice', {
        arguments: 'parsed',
        process (p: string, format?: string) {
            let sufix = format === 'd' ? '' : '€';

            if (!p) {
                return `— ${sufix}`;
            }
            return Price.format(p) + sufix;
        }
    });

    lib.registerUtil('roundNumber', {
        arguments: 'parsed',
        process (p: string | number, digits, round) {
            return $number.round(p, digits, round);
        }
    });


    lib.registerUtil('formatBigInt', {
        arguments: 'parsed',
        process (p: string | number | bigint, round: bigint) {
            return $bigint.toEther(p, 18, round);
        }
    });

}

if (typeof mask !== 'undefined') {
    registerUtils(mask);
}

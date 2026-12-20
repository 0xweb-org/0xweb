import { $fmt } from '@core/utils/$fmt';
import { $bigint } from '@dequanto/utils/$bigint';

export class UiNumberLabelCtr {
    @mask.deco.attr()
    value: number | bigint;

    @mask.deco.attr({ default: '' })
    type: '' | '$' | 'gwei' | 'eth';

    @mask.deco.attr({ default: 18, type: 'number' })
    decimals: number;

    getTitle(value: number | bigint, type: string, decimals: number): string {
        if (value == null) {
            return '';
        }
        return String(this.convert(value, type, decimals));
    }

    format(value: number | bigint, type: string, decimals: number): string {
        if (value == null) {
            return '—';
        }
        const number = this.convert(value, type, decimals);
        if (type === '$') {
            return $fmt.price(number);
        }
        const suffix = type === 'gwei' || type === 'eth'
            ? ' ' + type
            : typeof value === 'bigint' ? ' × 10' + String(decimals).replace(/\d/g, digit => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(digit)]) : '';
        return $fmt.humanize(number) + suffix;
    }

    private convert(value: number | bigint, type: string, decimals: number): number {
        if (typeof value !== 'bigint') {
            return Number(value);
        }
        return $bigint.toEther(value, type === 'gwei' ? 9 : type === 'eth' ? 18 : decimals);
    }
}

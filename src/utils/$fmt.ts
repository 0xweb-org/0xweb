import { TEth } from '@dequanto/models/TEth';
import { $number } from '@dequanto/utils/$number';

export namespace $fmt {
    export function addressAbbr (address: TEth.Address | string) {
        return '0×' + address.slice(2, 6) + '•••' + address.slice(-4);
    }

    export function price (n: number) {
        let str = humanize(n);
        return `$${str}`;
    }

    export function humanize (n: number) {
        return $number.humanize(n);
    }
}

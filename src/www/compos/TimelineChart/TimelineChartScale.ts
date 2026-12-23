export namespace TimelineChartScale {
    export function decimals(values: (string | null)[], mode: string, custom: string): number {
        if (mode !== 'auto') {
            const value = mode === 'custom' ? custom : mode;
            if (!/^\d+$/.test(value) || Number(value) > 255) {
                throw new Error('Decimals must be an integer from 0 to 255.');
            }
            return Number(value);
        }
        const digits = values.reduce((max, value) => Math.max(max, value == null ? 1
            : value.replace(/^-/, '').replace(/^0+/, '').length), 1);
        return [18, 8, 6].find(decimals => digits > decimals) ?? 0;
    }

    export function format(value: string, decimals: number): string {
        const negative = value.startsWith('-');
        const digits = value.replace(/^-/, '').padStart(decimals + 1, '0');
        if (decimals === 0) {
            return value;
        }
        const fraction = digits.slice(-decimals).replace(/0+$/, '');
        return `${negative ? '-' : ''}${digits.slice(0, -decimals)}${fraction ? '.' + fraction : ''}`;
    }

    export function suffix(decimals: number): string {
        return decimals === 0 ? '' : ` ×10${String(decimals).split('').map(digit => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(digit)]).join('')}`;
    }

    export function tick(value: number): string {
        return value == null ? '' : value.toLocaleString(undefined, { maximumSignificantDigits: 6 });
    }
}

import { $bigint } from '@dequanto/utils/$bigint';

export class UiBigIntLabelCtr {
    @mask.deco.attr()
    value: string | number | bigint;

    decimals = 0;

    @mask.deco.slotPrivate()
    selectUnit(_event: MouseEvent, decimals: number) {
        this.decimals = decimals;
    }

    format(value: string | number | bigint, decimals: number): string {
        if (value == null) {
            return '';
        }
        if (decimals === 0) {
            return String(value);
        }
        try {
            return String($bigint.toEther(value, decimals));
        } catch {
            return 'Unable to format value';
        }
    }
}

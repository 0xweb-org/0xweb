import { $bigint } from '@dequanto/utils/$bigint';

export class UintPickerCtr {
    conversionError = '';
    attr: { decimals?: number };
    private value: string;
    private input: HTMLInputElement;

    onRenderEnd(elements: HTMLElement[]) {
        this.input = elements[0].querySelector('input');
        if (this.attr.decimals != null) {
            this.setValue(this.value);
            return;
        }
        this.input.addEventListener('input', this.clearError);
    }

    private clearError = () => {
        this.conversionError = '';
    };

    @mask.deco.slotPrivate()
    scale(event: Event) {
        const select = event.target as HTMLSelectElement;
        const decimals = Number(select.value);
        select.value = '';
        if (!decimals || this.input.disabled || this.input.readOnly) {
            return;
        }

        const value = this.parse(this.input.value.trim(), decimals);
        if (!value) {
            return;
        }
        this.input.value = value;
        this.input.dispatchEvent(new Event('input', { bubbles: true }));
        this.input.focus({ preventScroll: true });
    }

    getValue() {
        return this.value;
    }

    setValue(value: string) {
        this.value = value;
        if (!this.input) {
            return;
        }
        this.conversionError = '';
        const decimals = Number(this.attr.decimals);
        const digits = String(value ?? '').padStart(decimals + 1, '0');
        this.input.value = value == null || value === '' ? '' : decimals === 0 ? digits
            : (digits.slice(0, -decimals) + '.' + digits.slice(-decimals)).replace(/\.?0+$/, '');
    }

    @mask.deco.slotPrivate()
    convert(event: Event) {
        this.conversionError = '';
        const text = (event.target as HTMLInputElement).value.trim();
        this.value = text ? this.parse(text, Number(this.attr.decimals)) : '';
        mask.Compo.signal.emitOut(this, 'input', this, [this.value]);
    }

    private parse(amount: string, decimals: number): string {
        if (!/^(?:\d+\.?\d*|\.\d+)$/.test(amount)) {
            this.conversionError = 'Enter a non-negative decimal amount.';
            return '';
        }
        const [whole, fraction = ''] = amount.split('.');
        const digits = fraction.replace(/0+$/, '');
        if (digits.length > decimals) {
            this.conversionError = 'This amount needs at least ' + digits.length + ' decimal places.';
            return '';
        }
        return $bigint.toWei((whole || '0') + digits, decimals - digits.length).toString();
    }

    dispose() {
        this.input?.removeEventListener('input', this.clearError);
    }
}

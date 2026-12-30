import { $bigint } from '@dequanto/utils/$bigint';

export class UintPickerCtr {
    conversionError = '';
    private input: HTMLInputElement;

    onRenderEnd(elements: HTMLElement[]) {
        this.input = elements[0].querySelector('input');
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

        const amount = this.input.value.trim();
        if (!/^(?:\d+\.?\d*|\.\d+)$/.test(amount)) {
            this.conversionError = 'Enter a non-negative decimal amount.';
            return;
        }
        // Keep the entire mantissa as digits so conversion never loses precision.
        const [whole, fraction = ''] = amount.split('.');
        const digits = fraction.replace(/0+$/, '');
        if (digits.length > decimals) {
            this.conversionError = `This amount needs at least ${digits.length} decimal places.`;
            return;
        }
        this.input.value = $bigint.toWei((whole || '0') + digits, decimals - digits.length).toString();
        this.input.dispatchEvent(new Event('input', { bubbles: true }));
        this.input.focus({ preventScroll: true });
    }

    dispose() {
        this.input?.removeEventListener('input', this.clearError);
    }
}

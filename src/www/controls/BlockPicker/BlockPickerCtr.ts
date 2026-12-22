export type BlockPickerValue = number | 'latest' | Date;

export class BlockPickerCtr {
    private value: BlockPickerValue = 'latest';
    state = { open: false, label: 'Latest', block: 'latest', date: '', mode: 'block', error: '' };
    scope = { bp: this.state };
    private element: HTMLElement;

    // MaskJS component dualbind defaults: getValue, setValue, and the input signal.
    getValue(): BlockPickerValue {
        return this.value instanceof Date ? new Date(this.value.getTime()) : this.value;
    }

    setValue(value: BlockPickerValue) {
        value ??= 'latest';
        if (value instanceof Date ? !Number.isFinite(value.getTime())
            : value !== 'latest' && (!Number.isSafeInteger(value) || value < 0)) {
            throw new Error('Expected latest, a non-negative safe integer, or a valid Date.');
        }
        this.value = value instanceof Date ? new Date(value.getTime()) : value;
        this.state.label = value instanceof Date ? value.toLocaleString()
            : value === 'latest' ? 'Latest' : '#' + value.toLocaleString('en-US');
        this.resetDraft();
    }

    onRenderEnd(elements: HTMLElement[]) {
        this.element = elements[0];
        document.addEventListener('pointerdown', this.outside);
        document.addEventListener('keydown', this.keydown);
    }

    @mask.deco.slotPrivate()
    toggle() {
        this.state.open = !this.state.open;
        if (this.state.open) {
            this.resetDraft();
            this.element.querySelector<HTMLInputElement>('.block-picker-block')?.focus();
        }
    }

    @mask.deco.slotPrivate()
    cancel() {
        this.state.open = false;
        this.element?.querySelector<HTMLButtonElement>('.block-picker-trigger')?.focus();
    }

    @mask.deco.slotPrivate()
    editBlock() {
        this.state.mode = 'block';
        this.state.date = '';
        this.state.error = '';
    }

    @mask.deco.slotPrivate()
    editDate() {
        this.state.mode = 'date';
        this.state.block = '';
        this.state.error = '';
    }

    @mask.deco.slotPrivate()
    latest() {
        this.state.block = 'latest';
        this.editBlock();
    }

    @mask.deco.slotPrivate()
    apply(event?: Event) {
        event?.preventDefault();
        let value: BlockPickerValue;
        if (this.state.mode === 'date') {
            value = new Date(this.state.date);
            if (!this.state.date || !Number.isFinite(value.getTime())) {
                this.state.error = 'Enter a valid local date and time.';
                return;
            }
        } else {
            const text = this.state.block.trim();
            value = text === 'latest' ? 'latest' : Number(text);
            if (value !== 'latest' && (!/^\d+$/.test(text) || !Number.isSafeInteger(value))) {
                this.state.error = 'Enter latest or a non-negative whole block number.';
                return;
            }
        }
        this.setValue(value);
        mask.Compo.signal.emitOut(this, 'input', this, [this.getValue()]);
        this.cancel();
    }

    private resetDraft() {
        this.state.mode = this.value instanceof Date ? 'date' : 'block';
        if (this.value instanceof Date) {
            const date = this.value;
            const pad = (value: number) => String(value).padStart(2, '0');
            this.state.date = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
                + `T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
        } else {
            this.state.date = '';
        }
        this.state.block = this.value instanceof Date ? '' : String(this.value);
        this.state.error = '';
    }

    private outside = (event: PointerEvent) => {
        if (this.state.open && !this.element.contains(event.target as Node)) {
            this.state.open = false;
        }
    };

    private keydown = (event: KeyboardEvent) => {
        if (event.key === 'Enter' && this.state.open && event.target instanceof HTMLInputElement
            && this.element.contains(event.target)) {
            this.apply(event);
        }
        if (event.key === 'Escape' && this.state.open) {
            event.preventDefault();
            this.cancel();
        }
    };

    dispose() {
        document.removeEventListener('pointerdown', this.outside);
        document.removeEventListener('keydown', this.keydown);
    }
}

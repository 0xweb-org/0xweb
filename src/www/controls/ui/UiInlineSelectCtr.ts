export class UiInlineSelectCtr {
    private element: HTMLSelectElement;
    private value: string;

    getValue(): string {
        return this.element?.value ?? this.value;
    }

    setValue(value: string) {
        this.value = value == null ? '' : String(value);
        if (this.element) {
            this.element.value = this.value;
        }
    }

    onRenderEnd(elements: HTMLElement[]) {
        this.element = elements[0] as HTMLSelectElement;
        if (this.value != null) {
            this.element.value = this.value;
        }
    }

    @mask.deco.slotPrivate()
    selectValue() {
        this.value = this.element.value;
        mask.Compo.signal.emitOut(this, 'input', this, [this.value]);
    }
}

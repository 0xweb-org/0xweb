export class UiDialogCtr {
    private element: HTMLDialogElement;

    onRenderEnd(elements: HTMLElement[]) {
        this.element = elements[0] as HTMLDialogElement;
    }

    open() {
        if (!this.element.open) this.element.showModal();
    }

    @mask.deco.slotPrivate()
    closeDialog() {
        this.element.close();
    }

    dispose() {
        this.element?.close();
    }
}

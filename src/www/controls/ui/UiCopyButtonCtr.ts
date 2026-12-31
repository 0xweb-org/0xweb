export class UiCopyButtonCtr {
    @mask.deco.attr()
    value: string;

    @mask.deco.attr()
    label: string;

    copyHint = '';
    copyFeedback = false;
    private copyTimer: ReturnType<typeof setTimeout>;
    private disposed = false;

    onRenderStart() {
        this.copyHint = this.label;
    }

    @mask.deco.slotPrivate()
    async copy() {
        if (this.value == null) {
            return;
        }
        clearTimeout(this.copyTimer);
        let message: string;
        try {
            await navigator.clipboard.writeText(this.value);
            message = 'Copied!';
        } catch {
            message = 'Unable to copy';
        }
        if (this.disposed) {
            return;
        }
        this.copyHint = message;
        this.copyFeedback = true;
        this.copyTimer = setTimeout(() => {
            this.copyFeedback = false;
            this.copyHint = this.label;
        }, 2000);
    }

    dispose() {
        this.disposed = true;
        clearTimeout(this.copyTimer);
    }
}

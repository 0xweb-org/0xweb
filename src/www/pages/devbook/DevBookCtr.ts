export class DevBookCtr {
    model = { busy: false, clicks: 0, recipient: '', accepted: false, notifications: true, disabledUnchecked: false, disabledChecked: true };
    private timer: ReturnType<typeof setTimeout>;

    @mask.deco.refCompo('UiDialog')
    dialog: { open(): void };

    @mask.deco.slotPrivate()
    countClick() {
        this.model.clicks++;
    }

    @mask.deco.slotPrivate()
    runActivity() {
        if (this.model.busy) return;
        this.model.busy = true;
        this.timer = setTimeout(() => { this.model.busy = false; }, 1_500);
    }

    @mask.deco.slotPrivate()
    showDialog() {
        this.dialog.open();
    }

    dispose() {
        clearTimeout(this.timer);
    }
}

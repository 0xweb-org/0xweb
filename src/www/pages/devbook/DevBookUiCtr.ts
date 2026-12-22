import type { BlockPickerValue } from '../../controls/BlockPicker/BlockPickerCtr';

export class DevBookUiCtr {
    numberExamples = { number: 1234567.89, price: 1354.39, gwei: 66960000n, eth: 1234560000000000000n, token: 123456789n, zero: 0 };
    model = { busy: false, clicks: 0, recipient: '', accepted: false, notifications: true, disabledUnchecked: false, disabledChecked: true, block: 'latest' as BlockPickerValue, blockChanges: 0 };
    private timer: ReturnType<typeof setTimeout>;

    @mask.deco.slotPrivate()
    resetBlock() {
        this.model.block = 'latest';
    }

    @mask.deco.slotPrivate()
    blockChanged() {
        this.model.blockChanges++;
    }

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

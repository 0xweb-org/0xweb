import type { UiDialogCtr } from './UiDialogCtr';

export class UiConfirmDialogCtr extends mask.Component {
    @mask.deco.refCompo('UiDialog')
    dialog: UiDialogCtr;

    open() {
        this.dialog.open();
    }

    @mask.deco.slotPrivate()
    confirm() {
        this.dialog.closeDialog();
        this.emitOut('confirmed');
    }
}

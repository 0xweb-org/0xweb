import type { BrowserAccount } from '../../services/AccountsService';

export class AddressPickerCtr {
    scope = { addressPicker: { account: null as BrowserAccount } };
    private input: HTMLInputElement;

    onRenderEnd(elements: HTMLElement[]) {
        this.input = elements[0].querySelector('input');
    }

    @mask.deco.slotPrivate()
    insertAddress() {
        const { account } = this.scope.addressPicker;
        if (!account || this.input.disabled || this.input.readOnly) {
            return;
        }
        // The text field owns the value and can be edited between selections.
        this.scope.addressPicker.account = null;
        this.input.value = account.address;
        this.input.dispatchEvent(new Event('input', { bubbles: true }));
        mask.Compo.signal.emitOut(this, 'addressPicked', this, [account]);
        this.input.focus({ preventScroll: true });
    }
}

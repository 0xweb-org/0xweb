export class TxCallCtr extends mask.Compo {
    onRenderStart() {
        this.scope = {
            call: this.attr.call,
            chain: this.attr.chain,
            canEdit: !!this.attr.editable
        };
    }
}

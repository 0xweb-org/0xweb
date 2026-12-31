import { AbiClient, type StandardAbi } from '../../clients/AbiClient';

export class StandardAbisCtr {
    model = { busy: true, total: 0, error: '', filter: '', items: [] as StandardAbi[] };
    private standards: StandardAbi[] = [];
    private disposed = false;

    onRenderStart() {
        void this.load();
    }

    @mask.deco.slotPrivate()
    async load() {
        this.model.busy = true;
        this.model.error = '';
        try {
            this.standards = await new AbiClient().standards();
            if (this.disposed) {
                return;
            }
            this.model.total = this.standards.length;
            this.filter();
            mask.Compo.signal.emitOut(this, 'listCount', this, ['standards', this.model.total]);
        } catch (error) {
            this.model.error = error.message;
        } finally {
            this.model.busy = false;
        }
    }

    @mask.deco.slotPrivate()
    filter() {
        const query = this.model.filter.trim().toLowerCase();
        this.model.items = this.standards.filter(item =>
            [item.id, item.name, item.description].some(value => value.toLowerCase().includes(query))
        );
    }

    dispose() {
        this.disposed = true;
    }
}

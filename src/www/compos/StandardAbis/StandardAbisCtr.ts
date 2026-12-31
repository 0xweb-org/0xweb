import { AbiClient, type StandardAbi } from '../../clients/AbiClient';

export class StandardAbisCtr {
    model = { busy: true, error: '', filter: '', items: [] as StandardAbi[] };
    private standards: StandardAbi[] = [];
    private abort = new AbortController();

    onRenderStart() {
        void this.load();
    }

    @mask.deco.slotPrivate()
    async load() {
        this.model.busy = true;
        this.model.error = '';
        try {
            this.standards = await new AbiClient().standards({ signal: this.abort.signal });
            this.filter();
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
        this.abort.abort();
    }
}

import { CatalogClient, type CatalogKind } from '../../clients/CatalogClient';

interface CatalogItem {
    id: string;
    name: string;
    description: string;
}

export class ContractCatalogListCtr {
    @mask.deco.attr()
    kind: CatalogKind;

    model = { kind: '' as string, icon: '', label: '', busy: true, total: 0, error: '', filter: '', items: [] as CatalogItem[] };
    private entries: CatalogItem[] = [];
    private disposed = false;

    onRenderStart() {
        this.model.kind = this.kind;
        this.model.icon = { standards: 'code', actions: 'layers', apps: 'apps' }[this.kind];
        this.model.label = this.kind === 'standards' ? 'standard ABIs' : this.kind;
        void this.load();
    }

    @mask.deco.slotPrivate()
    async load() {
        this.model.busy = true;
        this.model.error = '';
        try {
            this.entries = await new CatalogClient().list(this.kind);
            if (this.disposed) {
                return;
            }
            this.model.total = this.entries.length;
            this.filter();
            mask.Compo.signal.emitOut(this, 'listCount', this, [this.kind, this.model.total]);
        } catch (error) {
            this.model.error = error.message;
        } finally {
            this.model.busy = false;
        }
    }

    @mask.deco.slotPrivate()
    filter() {
        const query = this.model.filter.trim().toLowerCase();
        this.model.items = this.entries.filter(item =>
            [item.id, item.name, item.description].some(value => value.toLowerCase().includes(query))
        );
    }

    dispose() {
        this.disposed = true;
    }
}

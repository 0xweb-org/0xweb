import { TabIndicator } from '../../controls/ui/TabIndicator';
import { CatalogClient, type CatalogKind } from '../../clients/CatalogClient';
import { ContractsClient, type InstalledContract } from '../../clients/ContractsClient';
import { ChainLabel } from './ChainLabel';
import { config } from '@dequanto/config/Config';
import { AccountsService, type BrowserAccount } from '../../services/AccountsService';

const tabs = [
    { id: 'installed', icon: 'block', label: 'Installed' },
    { id: 'book', icon: 'address-book', label: 'Address Book' },
    { id: 'recent', icon: 'clock', label: 'Recent' },
    { id: 'standards', icon: 'code', label: 'Standard ABIs' },
    { id: 'actions', icon: 'layers', label: 'Actions' },
    { id: 'apps', icon: 'apps', label: 'Apps' }
] as const;

type TabId = typeof tabs[number]['id'];

export class ContractsPageCtr {
    private abort = new AbortController();
    private accounts = new AccountsService();
    private tab: TabId = 'installed';

    model = {
        address: '', chain: 'eth', addressError: '',
        chains: Object.entries(config.web3 ?? {}).filter(([, value]) => value?.chainId != null)
            .map(([platform, value]) => ({ platform, name: ChainLabel.name(platform), id: value.chainId }))
            .sort((a, b) => a.id - b.id),
        tabs: tabs.map(tab => ({ ...tab, count: null as number })),
        installed: null as Promise<InstalledContract[]>,
        ready: false,
        active: 'installed' as TabId | 'search'
    };

    @mask.deco.refElement('.contracts-tabs')
    private nav: HTMLElement;
    private detachIndicator: () => void;

    onRenderStart() {
        const options = { signal: this.abort.signal };
        this.model.installed = new ContractsClient().list(options);
        this.loadCount('installed', this.model.installed);
        const catalog = new CatalogClient();
        for (const kind of ['standards', 'actions', 'apps'] as const) {
            this.loadCount(kind, catalog.list(kind));
        }
        this.refreshAccountCounts();
    }

    private async loadCount(id: TabId, source: Promise<unknown[]>) {
        try {
            const items = await source;
            this.setCount(id, items.length);
        } catch {
            // The respective list displays the error when opened.
            this.setCount(id, null);
        }
    }

    @mask.deco.slot()
    viewActivation() {
        this.refreshAccountCounts();
    }

    @mask.deco.slot()
    refreshAccountCounts() {
        for (const id of ['book', 'recent'] as const) {
            try {
                const entries = id === 'book' ? this.accounts.list() : this.accounts.recent();
                this.setCount(id, entries.filter(account => AccountsService.requiresChain(account.type)).length);
            } catch {
                this.setCount(id, null);
            }
        }
    }

    onRenderEnd() {
        this.detachIndicator = TabIndicator.attach(this.nav);
    }

    dispose() {
        this.abort.abort();
        this.detachIndicator?.();
    }

    @mask.deco.slot()
    listCount(sender, id: TabId, count: number) {
        this.setCount(id, count);
    }

    private setCount(id: TabId, count: number | null) {
        const tab = this.model.tabs.find(item => item.id === id);
        if (tab) {
            tab.count = count;
        }
    }

    @mask.deco.slotPrivate()
    clearSearch() {
        this.model.address = '';
        this.search();
        this.nav.closest('.contracts-page').querySelector<HTMLInputElement>('.contracts-open input').focus();
    }

    @mask.deco.slotPrivate()
    addressPicked(sender, account: BrowserAccount) {
        if (account.platform) {
            this.model.chain = account.platform;
        }
    }

    @mask.deco.slotPrivate()
    search() {
        this.model.addressError = '';
        this.model.ready = AccountsService.validAddress(this.model.address.trim());
        this.model.active = !this.isCatalog(this.tab) && this.model.address.trim() ? 'search' : this.tab;
    }

    @mask.deco.slotPrivate()
    openContract(event: Event) {
        event.preventDefault();
        this.open();
    }

    @mask.deco.slot()
    openCatalogItem(event, id: string, kind: CatalogKind) {
        this.open(kind, id);
    }

    private isCatalog(id: TabId) {
        return id === 'standards' || id === 'actions' || id === 'apps';
    }

    private open(kind?: CatalogKind, id?: string) {
        const address = this.model.address.trim();
        if (!AccountsService.validAddress(address)) {
            this.model.addressError = 'Enter a valid 20-byte contract address.';
            document.querySelector<HTMLInputElement>('.contracts-open input[name="address"]')?.focus();
            return;
        }
        const section = kind === 'actions' || kind === 'apps' ? '/' + kind : '';
        const query = new URLSearchParams({ chain: this.model.chain });
        if (kind) {
            query.set({ standards: 'abi', actions: 'action', apps: 'app' }[kind], id);
        }
        ruta.navigate('/c/' + address + section + '?' + query);
    }

    @mask.deco.slotPrivate()
    selectTab(event: Event, id: TabId) {
        this.tab = id;
        if (!this.isCatalog(id)) {
            this.model.address = '';
        }
        this.search();
    }
}

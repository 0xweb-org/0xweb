import { AbiClient } from '../../clients/AbiClient';
import { ContractsClient, type InstalledContract } from '../../clients/ContractsClient';
import { ChainLabel } from './ChainLabel';
import { config } from '@dequanto/config/Config';
import { AccountsService, type BrowserAccount } from '../../services/AccountsService';

const tabs = [
    { id: 'installed', icon: 'block', label: 'Installed' },
    { id: 'book', icon: 'address-book', label: 'Address book' },
    { id: 'recent', icon: 'clock', label: 'Recent' },
    { id: 'standards', icon: 'code', label: 'Standard ABIs' }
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
    private resize: ResizeObserver;

    onRenderStart() {
        const options = { signal: this.abort.signal };
        this.model.installed = new ContractsClient().list(options);
        this.loadCount('installed', this.model.installed);
        this.loadCount('standards', new AbiClient().standards());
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
        this.resize = new ResizeObserver(() => this.positionIndicator());
        this.resize.observe(this.nav);
        this.nav.querySelectorAll('button').forEach(button => this.resize.observe(button));
    }

    dispose() {
        this.abort.abort();
        this.resize?.disconnect();
    }

    private positionIndicator() {
        const tab = this.nav?.querySelector<HTMLElement>('[aria-pressed="true"]');
        if (!tab || !tab.offsetWidth) {
            return;
        }
        const left = tab.offsetLeft;
        const right = left + tab.offsetWidth;
        this.nav.style.setProperty('--tab-left', left + 'px');
        this.nav.style.setProperty('--tab-width', tab.offsetWidth + 'px');
        if (left < this.nav.scrollLeft) {
            this.nav.scrollLeft = left;
        } else if (right > this.nav.scrollLeft + this.nav.clientWidth) {
            this.nav.scrollLeft = right - this.nav.clientWidth;
        }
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
        this.model.active = this.tab !== 'standards' && this.model.address.trim() ? 'search' : this.tab;
        this.positionIndicator();
    }

    @mask.deco.slotPrivate()
    openContract(event: Event) {
        event.preventDefault();
        this.open();
    }

    @mask.deco.slot()
    openStandard(event, id: string) {
        this.open(id);
    }

    private open(standard?: string) {
        const address = this.model.address.trim();
        if (!AccountsService.validAddress(address)) {
            this.model.addressError = 'Enter a valid 20-byte contract address.';
            document.querySelector<HTMLInputElement>('.contracts-open input[name="address"]')?.focus();
            return;
        }
        const href = this.href(address, this.model.chain);
        ruta.navigate(standard ? href + '&abi=' + encodeURIComponent(standard) : href);
    }

    private href(target: string, platform: string) {
        return '/contract/' + encodeURIComponent(target) + '?chain=' + encodeURIComponent(platform);
    }

    @mask.deco.slotPrivate()
    selectTab(event: Event, id: TabId) {
        this.tab = id;
        if (id !== 'standards') {
            this.model.address = '';
        }
        this.search();
    }
}

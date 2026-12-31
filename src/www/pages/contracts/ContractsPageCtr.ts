import { config } from '@dequanto/config/Config';
import { AccountsService, type BrowserAccount } from '../../services/AccountsService';

const tabs = [
    { id: 'installed', label: 'Installed' },
    { id: 'book', label: 'Address book' },
    { id: 'recent', label: 'Recent' },
    { id: 'standards', label: 'Standard ABIs' }
] as const;

export class ContractsPageCtr {
    private tab: typeof tabs[number]['id'] = 'installed';

    model = {
        address: '', chain: 'eth', addressError: '',
        chains: Object.entries(config.web3 ?? {}).filter(([, value]) => value?.chainId != null)
            .map(([platform, value]) => ({ platform, id: value.chainId }))
            .sort((a, b) => a.id - b.id),
        tabs, active: 'installed' as typeof tabs[number]['id'] | 'search'
    };

    @mask.deco.slotPrivate()
    addressPicked(sender, account: BrowserAccount) {
        if (account.platform) {
            this.model.chain = account.platform;
        }
    }

    @mask.deco.slotPrivate()
    search() {
        this.model.addressError = '';
        this.model.active = this.tab !== 'standards' && this.model.address.trim() ? 'search' : this.tab;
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
    selectTab(event: Event, id: typeof tabs[number]['id']) {
        this.tab = id;
        if (id !== 'standards') {
            this.model.address = '';
        }
        this.search();
    }
}

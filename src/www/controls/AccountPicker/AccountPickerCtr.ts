import { AccountsService, accountTypes, BrowserAccount } from '../../services/AccountsService';
import { ContractsClient } from '../../clients/ContractsClient';

type Tab = 'book' | 'contracts' | 'recent';

export class AccountPickerCtr extends mask.Component {
    @mask.deco.attr({ type: 'boolean', default: false })
    operator: boolean;

    @mask.deco.attr({ type: 'boolean', default: false })
    compact: boolean;

    @mask.deco.attr({ default: '' })
    platform: string;

    private state = {
        tab: 'book' as Tab, search: '', custom: false, error: '', busy: false,
        value: null as BrowserAccount, selected: '', label: '', short: '',
        operator: false, note: '', rows: [] as { account: BrowserAccount, id: string, label: string, short: string, index: number }[]
    };
    scope = { picker: this.state };
    private service = new AccountsService();
    private menu: HTMLElement;
    private trigger: HTMLButtonElement;
    private search: HTMLInputElement;
    private contracts: BrowserAccount[];
    private abort = new AbortController();

    onRenderStart() {
        this.state.operator = this.operator;
    }

    getValue() {
        return this.state.value;
    }

    setValue(value: BrowserAccount | null) {
        this.state.value = value;
        this.state.label = value ? accountTypes[value.type] : '';
        this.state.selected = value ? AccountsService.id(value) : '';
        this.state.short = value ? this.shorten(value.address) : '';
    }

    onRenderEnd(elements: HTMLElement[]) {
        const root = elements[0];
        this.trigger = root.querySelector('.account-picker-trigger, .address-picker-trigger');
        this.menu = root.querySelector('.account-picker-menu');
        this.search = this.menu.querySelector('input');
        this.trigger.popoverTargetElement = this.menu;
        this.menu.addEventListener('toggle', this.toggleMenu);
    }

    private toggleMenu = () => {
        if (!this.menu.matches(':popover-open')) {
            this.detach();
            return;
        }
        this.state.tab = 'book';
        this.state.search = '';
        this.state.custom = false;
        this.state.error = '';
        this.position();
        window.addEventListener('resize', this.position);
        document.addEventListener('scroll', this.position, true);
        this.refreshRows(true);
        this.search.focus({ preventScroll: true });
    };

    private position = () => {
        const rect = this.trigger.getBoundingClientRect();
        const width = Math.min(innerWidth - 24, Math.max(rect.width, 360));
        const below = innerHeight - rect.bottom - 16;
        const above = rect.top - 16;
        const up = below < 300 && above > below;
        const height = Math.min(innerHeight - 24, Math.max(220, up ? above : below));
        Object.assign(this.menu.style, {
            width: width + 'px', maxHeight: height + 'px',
            left: Math.max(12, Math.min(this.compact ? rect.right - width : rect.left, innerWidth - width - 12)) + 'px',
            top: up ? 'auto' : Math.max(12, Math.min(rect.bottom + 5, innerHeight - height - 12)) + 'px',
            bottom: up ? Math.max(12, Math.min(innerHeight - rect.top + 5, innerHeight - height - 12)) + 'px' : 'auto'
        });
    };

    @mask.deco.slotPrivate()
    async tab(_event, tab: Tab) {
        const state = this.state;
        if (state.custom) {
            state.search = '';
        }
        state.tab = tab;
        state.custom = false;
        state.error = '';
        this.search.focus();
        if (tab === 'contracts' && !this.contracts && !state.busy) {
            state.busy = true;
            try {
                const entries = await new ContractsClient().list({ signal: this.abort.signal });
                this.contracts = entries.filter(x => AccountsService.validAddress(x.address)).map(x => ({
                    type: 'contract', address: x.address as BrowserAccount['address'], name: x.name || 'Contract', platform: x.platform
                }));
            } catch (error) {
                if (state.tab === tab && !this.abort.signal.aborted) {
                    state.error = error.message;
                }
            } finally {
                state.busy = false;
            }
        }
        this.filter();
    }

    @mask.deco.slotPrivate()
    filter() {
        this.refreshRows(false);
    }

    private refreshRows(opening: boolean) {
        const state = this.state;
        const query = state.search.trim().toLowerCase();
        if (state.custom) {
            state.error = '';
            return;
        }
        try {
            const book = this.service.list();
            if (opening && !this.compact && !this.operator && state.value?.address) {
                const { address, platform } = state.value;
                const chain = this.platform || platform;
                const saved = book.some(x => x.address.toLowerCase() === address.toLowerCase()
                    && (!chain || !x.platform || x.platform === chain));
                if (!saved) {
                    state.custom = true;
                    state.search = address;
                    if (state.rows.length) {
                        state.rows = [];
                    }
                    return;
                }
            }
            let entries = state.tab === 'recent' ? this.service.recent()
                : state.tab === 'contracts' ? this.contracts ?? [] : book;
            if (this.operator) {
                entries = entries.map(x => book.find(y => AccountsService.id(y) === AccountsService.id(x)))
                    .filter(x => x && x.type !== 'token' && x.type !== 'contract');
            }
            const matches = entries.filter(x => (!this.platform || !x.platform || this.platform === x.platform)
                && [x.name, x.address, x.symbol, x.platform].some(v => v?.toLowerCase().includes(query)));
            state.note = matches.length ? '' : query ? 'No matching addresses'
                : state.tab === 'recent' ? 'No recent selections'
                : state.tab === 'contracts' ? 'No installed contracts' : 'No saved addresses';
            if (matches.length || state.rows.length) {
                state.rows = matches.map((account, index) => ({
                    account, index, id: AccountsService.id(account),
                    short: this.shorten(account.address), label: accountTypes[account.type]
                }));
            }
        } catch (error) {
            state.error = error.message;
        }
    }

    @mask.deco.slotPrivate()
    plain() {
        const address = this.state.search.trim();
        if (!AccountsService.validAddress(address)) {
            this.state.error = this.state.custom || address ? 'Enter a complete 20-byte address.' : '';
            this.state.custom = true;
            this.search.focus();
            return;
        }
        if (this.state.custom && this.state.value?.address.toLowerCase() === address.toLowerCase()) {
            this.menu.hidePopover();
            this.trigger.focus({ preventScroll: true });
            return;
        }
        this.choose({ name: 'Custom address', address, type: 'eoa' });
    }

    @mask.deco.slotPrivate()
    pick(_event, index: number) {
        this.choose(this.state.rows[index].account);
    }

    private choose(account: BrowserAccount) {
        this.service.remember(account);
        this.setValue(account);
        this.menu.hidePopover();
        this.trigger.focus({ preventScroll: true });
        this.emitOut('input', account);
    }

    @mask.deco.slotPrivate()
    enter(event: KeyboardEvent) {
        if (event.key !== 'Enter') {
            return;
        }
        event.preventDefault();
        if (!this.operator && (this.state.custom || AccountsService.validAddress(this.state.search.trim()))) {
            this.plain();
        } else if (this.state.rows.length === 1) {
            this.pick(event, 0);
        }
    }

    @mask.deco.slotPrivate()
    addAccount() {
        this.menu.hidePopover();
        ruta.navigate('/address-book');
    }

    private shorten(address: string) {
        return address.slice(0, 6) + '…' + address.slice(-4);
    }

    private detach() {
        window.removeEventListener('resize', this.position);
        document.removeEventListener('scroll', this.position, true);
    }

    dispose() {
        this.abort.abort();
        this.menu?.removeEventListener('toggle', this.toggleMenu);
        this.detach();
    }
}

import { config } from '@dequanto/config/Config';
import { AccountsService, accountTypes, AccountType, BrowserAccount, AccountAddress } from '../../services/AccountsService';
import type { UiDialogCtr } from '../../controls/ui/UiDialogCtr';

export class AccountsPageCtr {
    private accounts = new AccountsService();
    private items: BrowserAccount[] = [];

    @mask.deco.refCompo('UiDialog')
    dialog: UiDialogCtr;

    model = {
        rows: [], visibleCount: 0, count: 0, search: '', error: '', saving: false, formError: '',
        types: Object.entries(accountTypes).map(([value, name]) => ({ value, name })),
        chains: Object.entries(config.web3 ?? {}).filter(([, value]) => value?.chainId != null)
            .map(([platform, value]) => ({ platform, id: value.chainId }))
            .sort((a, b) => a.id - b.id),
        name: '', address: '', type: 'eoa' as AccountType, platform: 'eth', symbol: '', decimals: '',
        operator: null as BrowserAccount, needsOperator: false, needsChain: false, removing: ''
    };

    onRenderStart() {
        this.load();
    }

    onRenderEnd() {
        window.addEventListener('storage', this.load);
    }

    private load = () => {
        try {
            this.items = this.accounts.list();
            this.model.count = this.items.length;
            this.model.error = '';
            this.filter();
        } catch (error) {
            this.model.error = error.message;
        }
    };

    @mask.deco.slotPrivate()
    filter() {
        const query = this.model.search.trim().toLowerCase();
        const matches = this.items.filter(x => [x.name, x.address, x.symbol, x.type, x.platform]
            .some(v => v?.toLowerCase().includes(query)));
        this.model.visibleCount = matches.length;
        if (!matches.length && !this.model.rows.length) {
            return;
        }
        this.model.rows = matches.map(item => ({
            ...item, id: AccountsService.id(item), label: accountTypes[item.type],
            chainId: this.model.chains.find(x => x.platform === item.platform)?.id,
            operator: this.items.find(x => AccountsService.id(x) === item.operatorId)?.name
        }));
    }

    @mask.deco.slotPrivate()
    newAccount() {
        if (this.model.saving) {
            return;
        }
        Object.assign(this.model, {
            name: '', address: '', type: 'eoa', operator: null, symbol: '', decimals: '',
            platform: this.model.chains.find(x => x.platform === 'eth')?.platform ?? this.model.chains[0]?.platform ?? '',
            formError: '', needsOperator: false, needsChain: false, removing: ''
        });
        this.dialog.open();
    }

    @mask.deco.slotPrivate()
    optionsChanged() {
        const m = this.model;
        m.needsChain = AccountsService.requiresChain(m.type);
        m.needsOperator = AccountsService.requiresOperator(m.type);
        m.formError = '';
        if (!m.needsOperator || (m.operator?.platform && m.operator.platform !== m.platform)) {
            m.operator = null;
        }
    }

    @mask.deco.slotPrivate()
    async save(event: Event) {
        event.preventDefault();
        const m = this.model;
        if (m.saving) {
            return;
        }
        m.formError = '';
        m.saving = true;
        try {
            await this.accounts.add({
                type: m.type, name: m.name, address: m.address as AccountAddress,
                platform: m.platform, operatorId: m.operator ? AccountsService.id(m.operator) : undefined,
                symbol: m.symbol, decimals: String(m.decimals).trim() === '' ? NaN : Number(m.decimals)
            });
            this.dialog.closeDialog();
            m.search = '';
            this.load();
        } catch (error) {
            m.formError = error.message;
        } finally {
            m.saving = false;
        }
    }

    @mask.deco.slotPrivate()
    remove(_event, id: string) {
        if (this.model.removing !== id) {
            this.model.removing = id;
            return;
        }
        try {
            this.accounts.remove(id);
            this.load();
        } catch (error) {
            this.model.error = error.message;
        } finally {
            this.model.removing = '';
        }
    }

    @mask.deco.slotPrivate()
    cancelRemove() {
        this.model.removing = '';
    }

    dispose() {
        window.removeEventListener('storage', this.load);
    }
}

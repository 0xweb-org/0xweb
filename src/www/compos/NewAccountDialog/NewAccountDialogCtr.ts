import { config } from '@dequanto/config/Config';
import { AccountsService, accountTypes, AccountType, BrowserAccount, AccountAddress } from '../../services/AccountsService';
import type { UiDialogCtr } from '../../controls/ui/UiDialogCtr';

export class NewAccountDialogCtr extends mask.Component {
    private accounts = new AccountsService();

    @mask.deco.refCompo('UiDialog')
    dialog: UiDialogCtr;

    model = {
        saving: false, formError: '',
        types: Object.entries(accountTypes).map(([value, name]) => ({ value, name })),
        chains: Object.entries(config.web3 ?? {}).filter(([, value]) => value?.chainId != null)
            .map(([platform, value]) => ({ platform, id: value.chainId }))
            .sort((a, b) => a.id - b.id),
        name: '', address: '', type: 'eoa' as AccountType, platform: 'eth', symbol: '', decimals: '',
        operator: null as BrowserAccount, needsOperator: false, needsChain: false
    };

    open(initial?: { name: string; address: string; platform: string }) {
        if (this.model.saving) {
            return;
        }
        Object.assign(this.model, {
            name: initial?.name ?? '',
            address: initial?.address ?? '',
            type: initial ? 'contract' : 'eoa',
            platform: initial?.platform ?? this.model.chains.find(x => x.platform === 'eth')?.platform
                ?? this.model.chains[0]?.platform ?? '',
            operator: null, symbol: '', decimals: '', formError: ''
        });
        this.optionsChanged();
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
            this.emitOut('accountSaved');
        } catch (error) {
            m.formError = error.message;
        } finally {
            m.saving = false;
        }
    }
}

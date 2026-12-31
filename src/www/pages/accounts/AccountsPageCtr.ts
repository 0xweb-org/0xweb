import { AddressIdenticon } from '../../controls/ui/AddressIdenticon';
import { ChainLabel } from '../contracts/ChainLabel';
import { config } from '@dequanto/config/Config';
import { AccountsService, accountTypes, type BrowserAccount } from '../../services/AccountsService';
import type { NewAccountDialogCtr } from '../../compos/NewAccountDialog/NewAccountDialogCtr';

export class AccountsPageCtr {
    private accounts = new AccountsService();
    private items: BrowserAccount[] = [];

    @mask.deco.refCompo('NewAccountDialog')
    dialog: NewAccountDialogCtr;

    model = {
        rows: [], visibleCount: 0, count: 0, search: '', error: '', removing: ''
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
            icon: AddressIdenticon.toDataUrl(item.address),
            network: item.platform ? ChainLabel.name(item.platform) : 'Any network',
            chainId: config.web3?.[item.platform]?.chainId,
            operator: this.items.find(x => AccountsService.id(x) === item.operatorId)?.name
        }));
    }

    @mask.deco.slotPrivate()
    newAccount() {
        this.model.removing = '';
        this.dialog.open();
    }

    @mask.deco.slotPrivate()
    accountSaved() {
        this.model.search = '';
        this.load();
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

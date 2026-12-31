import type { NewAccountDialogCtr } from '../../compos/NewAccountDialog/NewAccountDialogCtr';
import { ContractsClient, type InstalledContract } from '../../clients/ContractsClient';
import { AccountsService, type BrowserAccount } from '../../services/AccountsService';

type ContractRow = InstalledContract & { href: string };

class ContractsListCtr extends mask.Component {
    model = { busy: false, error: '', contracts: [] as ContractRow[] };

    protected row(item: InstalledContract | BrowserAccount, chain = 'eth'): ContractRow {
        const platform = item.platform || chain;
        const target = 'type' in item ? item.address : item.name || item.address;
        const href = '/contract/' + encodeURIComponent(target) + '?chain=' + encodeURIComponent(platform);
        return { name: item.name, address: item.address, platform, href };
    }
}

export class InstalledContractsListCtr extends ContractsListCtr {
    onRenderStart() {
        void this.load();
    }

    private async load() {
        this.model.busy = true;
        try {
            const installed = await new ContractsClient().list();
            this.model.contracts = installed.map(item => this.row(item));
        } catch (error) {
            this.model.error = error.message;
        } finally {
            this.model.busy = false;
        }
    }
}

abstract class AccountContractsListCtr extends ContractsListCtr {
    @mask.deco.attr({ type: 'boolean' })
    active: boolean;

    protected accounts = new AccountsService();

    protected abstract rows(): ContractRow[];

    onRenderStart() {
        this.refresh();
    }

    onAttributeSet(key: string) {
        if (key === 'active' && this.active) {
            this.refresh();
        }
    }

    protected refresh() {
        try {
            this.model.contracts = this.rows();
            this.model.error = '';
        } catch (error) {
            this.model.error = error.message;
        }
    }
}

export class AddressBookContractsListCtr extends AccountContractsListCtr {
    protected rows() {
        return this.accounts.list()
            .filter(account => AccountsService.requiresChain(account.type))
            .map(account => this.row(account));
    }
}

export class RecentContractsListCtr extends AccountContractsListCtr {
    @mask.deco.refCompo('NewAccountDialog')
    dialog: NewAccountDialogCtr;

    protected rows() {
        const saved = new Set(this.accounts.list().map(account => AccountsService.id(account)));
        return this.accounts.recent()
            .filter(account => AccountsService.requiresChain(account.type))
            .map(account => {
                const id = AccountsService.id(account);
                return { ...this.row(account), id, saved: saved.has(id) };
            });
    }

    @mask.deco.slotPrivate()
    addAccount(event, item: ContractRow) {
        this.dialog.open(item);
    }

    @mask.deco.slotPrivate()
    accountSaved() {
        this.refresh();
    }

    @mask.deco.slotPrivate()
    removeRecent(event, id: string) {
        try {
            this.accounts.removeRecent(id);
            this.refresh();
        } catch (error) {
            this.model.error = error.message;
        }
    }
}

export class SearchResultContractsListCtr extends ContractsListCtr {
    @mask.deco.attr({ default: '' })
    query: string;

    @mask.deco.attr()
    chain: string;

    private accounts = new AccountsService();
    private installed: InstalledContract[];
    private loadError = '';

    onRenderStart() {
        this.filter();
        void this.load();
    }

    private async load() {
        try {
            this.installed = await new ContractsClient().list();
        } catch (error) {
            this.loadError = error.message;
        }
        this.filter();
    }

    onAttributeSet(key: string) {
        if (key === 'query' || key === 'chain') {
            this.filter();
        }
    }

    private filter() {
        const query = this.query.trim().toLowerCase();
        if (!query) {
            return;
        }
        const rows = new Map<string, ContractRow>();
        const add = (item: InstalledContract | BrowserAccount) => {
            const fields = [item.name, item.address, 'symbol' in item ? item.symbol : null];
            if (!fields.some(value => value?.toLowerCase().includes(query))) {
                return;
            }
            const row = this.row(item, this.chain);
            const key = row.platform + ':' + row.address.toLowerCase();
            if (!rows.has(key)) {
                rows.set(key, row);
            }
        };
        this.installed?.forEach(add);
        let error = this.loadError;
        try {
            this.accounts.list().forEach(add);
            this.accounts.recent().forEach(add);
        } catch (err) {
            error = err.message;
        }
        this.model.contracts = Array.from(rows.values());
        this.model.error = rows.size ? '' : error;
        this.model.busy = !rows.size && !error && !this.installed;
    }
}

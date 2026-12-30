import di from 'a-di';
import memd from 'memd';
import { WalletClient } from '@dequanto/clients/WalletClient';
import { TEth } from '@dequanto/models/TEth';
import { EIP6963ProviderDetail } from '@dequanto/wallets/EIP6963ProviderFactory';
import { class_EventEmitter } from 'atma-utils';
import { NameService } from '@dequanto/ns/NameService';
import { Web3ClientFactory } from '@dequanto/clients/Web3ClientFactory';
import { $address } from '@dequanto/utils/$address';

interface IConnectedAccount {
    info: EIP6963ProviderDetail["info"];
    provider: EIP6963ProviderDetail["provider"];
    account: TEth.Address;
    ns: string;
}
interface IWalletServiceEvents {
    connected: (connected: IConnectedAccount) => void;
    onProviders: (providers: EIP6963ProviderDetail[]) => void;
}

export class WalletService extends class_EventEmitter<IWalletServiceEvents> {
    private readonly storageKey = 'accounts.json';
    private selection: ISelectedAccount;
    public wallet = di.resolve(WalletClient);
    public connected = {
        info: null,
        provider: null,
        account: null,
        ns: null
    } satisfies IConnectedAccount;

    @memd.deco.memoize()
    async initialize() {
        this.selection = this.loadSelection();
        this.wallet.factory
            .on('onAccountsChanged', this.onAccountsChanged)
            .on('onAccountsConnected', this.onProvidersChanges)
            .on('onProviderRegistered', this.onProvidersChanges)
            .on('onChainChanged', (provider, chainId) => {
                provider.info.chainId = chainId;
            });
        await this.onProvidersChanges();
    }

    getProviders() {
        return this.wallet.getProviders();
    }

    async connectWallet(providerId?: string) {
        const providers = await this.getProviders();
        const provider = providerId == null ? providers[0] : providers.find(x => x.info.uuid === providerId || x.info.rdns === providerId);
        if (!provider) {
            throw new Error('No browser wallet detected.');
        }
        const accounts = await this.wallet.connect(provider.info.uuid);
        if (accounts?.length) {
            this.setAccount(provider, accounts[0]);
        }
        return this.connected;
    }

    async connectAccount(account: TEth.Address, providerId?: string) {
        const providers = await this.getProviders();
        const provider = providers.find(x => (!providerId || x.info.uuid === providerId)
            && x.accounts?.some(address => $address.eq(address, account)));
        if (!provider) {
            throw new Error(`Provider for ${account} not found`);
        }
        this.setAccount(provider, account);
        return this.connected;
    }

    async disconnectAccount() {
        // An explicit disconnect must survive a reload even if eth_accounts still returns addresses.
        this.saveSelection({ account: null });
        Object.assign(this.connected, { account: null, info: null, provider: null, ns: null });
        await this.wallet.disconnect();
        this.emit('connected', this.connected);
        return this.connected;
    }

    private setAccount(provider: EIP6963ProviderDetail, account: TEth.Address) {
        if (this.connected.provider === provider.provider && this.connected.account === account) {
            return;
        }
        const { info } = provider;
        this.wallet.factory.useProvider(info.uuid);
        this.saveSelection({ account, info: { rdns: info.rdns, name: info.name } });
        Object.assign(this.connected, { account, info, provider: provider.provider, ns: null });
        this.emit('connected', this.connected);

        // A slow reverse lookup must not delay persistence or replace a later selection.
        void this.resolveNs(account).then(ns => {
            if (ns?.name && this.connected.account === account && this.connected.provider === provider.provider) {
                this.connected.ns = ns.name;
                this.emit('connected', this.connected);
            }
        }).catch(() => null);
    }

    private loadSelection(): ISelectedAccount {
        try {
            const saved: ISelectedAccount = JSON.parse(localStorage.getItem(this.storageKey));
            if (saved && (!saved.account || $address.isEmpty(saved.account))) {
                return { account: null };
            }
            if ((saved?.info?.rdns || saved?.info?.name) && /^0x[0-9a-f]{40}$/i.test(saved.account)) {
                return saved;
            }
        } catch {
            // Storage can be unavailable in private browsing.
        }
    }

    private saveSelection(selection: ISelectedAccount) {
        this.selection = selection;
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(selection));
        } catch {
            // The wallet can still be used for this page session.
        }
    }

    private onAccountsChanged = (provider: EIP6963ProviderDetail, accounts: TEth.Address[]) => {
        if (this.connected.provider === provider.provider && !accounts.some(x => $address.eq(x, this.connected.account))) {
            void this.disconnectAccount();
        }
        void this.onProvidersChanges();
    };

    private onProvidersChanges = async () => {
        const providers = await this.getProviders();
        if (!this.connected.provider) {
            const saved = this.selection;
            if (saved?.account) {
                // EIP-6963 UUIDs are page-scoped. Match the wallet by its stable identifier.
                const id = saved.info.rdns || saved.info.name;
                const provider = providers.find(x => (x.info.rdns || x.info.name) === id
                    && x.accounts?.some(address => $address.eq(address, saved.account)));
                if (provider) {
                    const account = provider.accounts.find(address => $address.eq(address, saved.account));
                    this.setAccount(provider, account);
                }
            } else if (!saved) {
                const provider = providers.find(x => x.accounts?.length > 0);
                if (provider) {
                    this.setAccount(provider, provider.accounts[0]);
                }
            }
        }
        this.emit('onProviders', providers);
    };

    @memd.deco.memoize()
    private async resolveNs (account: TEth.Address) {
        let ethClient = await Web3ClientFactory.getAsync('eth');
        let service = di.resolve(NameService, ethClient);
        return await service.getReverseName(account);
    }
}

interface ISelectedAccount {
    account: TEth.Address | null;
    info?: Pick<EIP6963ProviderDetail['info'], 'rdns' | 'name'>;
}

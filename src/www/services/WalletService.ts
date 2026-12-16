import di from 'a-di';
import memd from 'memd';
import { WalletClient } from '@dequanto/clients/WalletClient';
import { JsonObjectStore } from '@dequanto/json/JsonObjectStore';
import { TEth } from '@dequanto/models/TEth';
import { EIP6963ProviderDetail } from '@dequanto/wallets/EIP6963ProviderFactory';
import { class_EventEmitter } from 'atma-utils';
import { NameService } from '@dequanto/ns/NameService';
import { Web3ClientFactory } from '@dequanto/clients/Web3ClientFactory';
import { $address } from '@dequanto/utils/$address';
import alot from 'alot';
import { $account } from '@dequanto/utils/$account';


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
    private storage = new AccountStorage()
    private providers = [] as EIP6963ProviderDetail[];

    public wallet = di.resolve(WalletClient)
    public connected = {
        info: null,
        provider: null,
        account: null,
        ns: null
    } satisfies IConnectedAccount;

    @memd.deco.memoize()
    async initialize() {

        this.onAccountsChanged = this.onAccountsChanged.bind(this);
        this.onProvidersChanges = this.onProvidersChanges.bind(this);
        this.onChainChanged = this.onChainChanged.bind(this);

        this.wallet
            .factory
            .on('onAccountsChanged', this.onProvidersChanges)
            .on('onProviderRegistered', this.onProvidersChanges)
            .on('onChainChanged', this.onChainChanged);


        let [
            store,
            providers,
        ] = await Promise.all([
            this.storage.load(),
            this.getProviders(),
        ]);
        if (store.account) {
            this.connected.account = store.account;
            this.connected.info = store.info;

            let providerDetails = this.getProviderDetails(providers, store.info.rdns);
            this.connected.provider = providerDetails?.provider;
            if (providerDetails != null) {
                await this.ensureAccountIsConnectedOrSelectFirst(providerDetails, store.account);
            } else {
                this.providers.push({
                    info: store.info,
                    provider: null,
                    accounts: [ store.account ],
                })
            }
        } else {
            await this.discoverAccount();
        }
    }

    async getProviders() {
        let arr = await this.wallet.getProviders();
        // let current = alot(this.providers).toDictionary(x => this.getIdentifier(x.info), x => x)
        // let newArr = arr.filter(x => this.getIdentifier(x.info) in current === false);
        if (arr.length > 0) {
            let newDict = alot(arr).toDictionary(x => this.getIdentifier(x.info), x => x);
            let oldProviders = this.providers.filter(x => x.provider != null && this.getIdentifier(x.info) in newDict === false);
            this.providers = [ ...oldProviders, ...arr ];
        }
        return this.providers;
    }

    /**
     * Connect Wallet (Browser Extensions + Mobile QR)
     */
    async connectWallet(providerId?: string): Promise<WalletService['connected']> {
        try {
            let providers = await this.wallet.getProviders();
            let provider = providerId == null ? providers[0] : this.getProviderDetails(providers, providerId);
            if (!provider) throw new Error('No browser wallet detected.');
            let accounts = await this.wallet.connect(provider.info.rdns);
            if (accounts.length > 0) {
                // Select the First Account as default One, later UI should suggest user to pick another one
                await this.setAccount(provider, accounts[0]);
            }
            return this.connected;
        } catch (error) {
            throw error;
        }
    }
    async connectAccount(account: TEth.Address) {
        try {
            let providers = await this.wallet.getProviders();
            let provider = providers.find(x => x.accounts?.some(providerAcc => $address.eq(providerAcc, account)));
            if (provider == null) {
                throw new Error(`Provider for ${account} not found`);
            }
            // Select the First Account as default One, later UI should suggest user to pick another one
            await this.setAccount(provider, account);
            return this.connected;
        } catch (error) {
            throw error;
        }
    }

    async disconnectAccount(account: TEth.Address) {
        try {
            let providers = await this.wallet.getProviders();
            let provider = providers.find(x => x.accounts?.some(providerAcc => $address.eq(providerAcc, account)));
            if (provider == null) {
                provider = this.providers.find(x => x.accounts?.some(providerAcc => $address.eq(providerAcc, account)))
            }
            if (provider == null) {
                throw new Error(`Provider for ${account} not found`);
            }
            // Select the First Account as default One, later UI should suggest user to pick another one
            await this.setAccount(provider, $address.ZERO);
            return this.connected;
        } catch (error) {
            throw error;
        }
    }

    private getProviderDetails(providers: EIP6963ProviderDetail[], id: string) {
        return providers.find(x => x.info.rdns === id);
    }
    private async discoverAccount() {
        let providers = await this.wallet.getProviders();
        let provider = providers.find(x => x.accounts?.length > 0);
        if (provider) {
            await this.setAccount(provider, provider.accounts[0]);
        }
    }
    private async setAccount(provider: EIP6963ProviderDetail, account: TEth.Address) {
        if (this.connected.account === account) {
            return;
        }
        if (provider == null) {
            return;
        }

        let ns = $address.isEmpty(account) === false
            ? await this.resolveNs(account).catch(() => null)
            : null;

        this.connected.account = account;
        this.connected.info = provider.info;
        this.connected.provider = provider.provider;
        this.connected.ns = ns?.name ?? null;
        await this.storage.save({
            account: this.connected.account,
            info: this.connected.info,
            ns: ns?.name
        });
        this.emit('connected', this.connected);
    }

    private async ensureAccountIsConnectedOrSelectFirst(providerDetails: EIP6963ProviderDetail | null, connectedAccount: TEth.Address) {
        if (providerDetails == null) {
            return;
        }
        if (providerDetails.accounts?.length > 0) {
            let hasAccount = providerDetails.accounts.includes(connectedAccount);
            if (hasAccount === false) {
                await this.setAccount(providerDetails, providerDetails.accounts[0]);
            }
        } else {
            await this.setAccount(providerDetails, $address.ZERO);
        }
    }

    @memd.deco.memoize()
    private async resolveNs (account: TEth.Address) {
        let ethClient = await Web3ClientFactory.getAsync('eth');
        let service = di.resolve(NameService, ethClient);
        return await service.getReverseName(account);
    }

    private getIdentifier (info: EIP6963ProviderDetail['info']) {
        return info.rdns || info.name;
    }

    private onAccountsChanged (details: EIP6963ProviderDetail, accounts: TEth.Address[]): void {

    }
    private async onProvidersChanges () {

        let providers = await this.wallet.getProviders();

        if ($address.isEmpty(this.connected.account) === false) {
            let providerDetails = this.getProviderDetails(providers, this.connected.info.rdns);
            if (this.connected.provider == null) {
                this.connected.provider = providerDetails?.provider;
            }
            if (providerDetails != null) {
                await this.ensureAccountIsConnectedOrSelectFirst(providerDetails, this.connected.account);
            }
        }
        if ($address.isEmpty(this.connected.account) && this.connected.account !== $address.ZERO) {
            await this.discoverAccount();
        }
        this.emit('onProviders', providers);
    }
    private async onChainChanged (provider: EIP6963ProviderDetail, chainId: number) {
        let p = this.providers.find(x => x.info.rdns === provider.info.rdns);
        if (p == null) {
            return;
        }
        p.info.chainId = chainId;
    }
}


interface ISelectedAccount {
    info: EIP6963ProviderDetail['info']
    account: TEth.Address
    ns: string
}

class AccountStorage {

    storage = new JsonObjectStore<ISelectedAccount>({
        path: 'accounts.json',
        transport: 'localStorage'
    })

    async load() {
        return this.storage.get();
    }
    async save(data: ISelectedAccount) {
        await this.storage.save(data);
    }
}

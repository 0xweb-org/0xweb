import di from 'a-di';
import { WalletService } from '@core/www/services/WalletService';
import type { EIP6963ProviderDetail } from '@dequanto/wallets/EIP6963ProviderFactory';
import type { TEth } from '@dequanto/models/TEth';

export class ConnectButtonCtr {
    model = { busy: true, error: '', label: 'Connect wallet', selected: null as string, providerId: '', providers: [] as EIP6963ProviderDetail[] };
    private service: WalletService;
    private disposed = false;

    @mask.deco.refCompo('UiDialog')
    dialog: { open(): void; closeDialog(): void };

    onRenderStart() {
        void this.initialize();
    }

    private async initialize() {
        try {
            if (this.disposed) return;
            this.service = di.resolve(WalletService);
            this.service.on('connected', this.updateConnected);
            this.service.on('onProviders', this.updateProviders);
            await this.service.initialize();
            if (this.disposed) return;
            this.updateProviders(await this.service.getProviders());
        } catch (error) {
            this.model.error = error.message || 'Unable to load wallets.';
        } finally {
            this.model.busy = false;
        }
    }

    private updateConnected = () => {
        const connected = this.service.connected;
        const account = connected?.provider && connected.account && !/^0x0+$/i.test(connected.account) ? connected.account : null;
        if (account && account !== this.model.selected) {
            // A parent +if can hide this component after connecting without disposing its modal.
            this.dialog?.closeDialog();
        }
        this.model.selected = account;
        this.model.providerId = connected.info?.uuid ?? '';
        this.model.label = account ? connected.ns || `${account.slice(0, 6)}...${account.slice(-4)}` : 'Connect wallet';
    };

    private updateProviders = (providers: EIP6963ProviderDetail[]) => {
        this.model.providers = [...providers];
        this.updateConnected();
    };

    @mask.deco.slotPrivate()
    showWallets() {
        this.dialog.open();
    }

    @mask.deco.slotPrivate()
    connectWallet(event: Event, provider: EIP6963ProviderDetail) {
        if (!provider.provider) {
            this.model.error = 'This wallet is unavailable. Unlock or enable its browser extension.';
            return;
        }
        void this.run(() => this.service.connectWallet(provider.info.uuid));
    }

    @mask.deco.slotPrivate()
    toggleAccount(event: Event, account: TEth.Address, providerId: string) {
        void this.run(() => this.model.selected === account && this.model.providerId === providerId
            ? this.service.disconnectAccount()
            : this.service.connectAccount(account, providerId));
    }

    private async run(action: () => Promise<WalletService['connected']>) {
        if (this.model.busy || !this.service) return;
        this.model.busy = true;
        this.model.error = '';
        try {
            const result = await action();
            if (!result) throw new Error('Wallet request was not completed. Please try again.');
            this.updateProviders(await this.service.getProviders());
        } catch (error) {
            this.model.error = error.message || 'Wallet request failed.';
        } finally {
            this.model.busy = false;
        }
    }

    dispose() {
        this.disposed = true;
        this.service?.off('connected', this.updateConnected);
        this.service?.off('onProviders', this.updateProviders);
    }
}

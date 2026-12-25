import { ContractsClient } from '@www/clients/ContractsClient';
import { $config } from '@dequanto/utils/$config';

export class ContractPageCtr {
    model = {
        contractRoute: null as { addressOrName: string; base: string; query: string },
        section: 'functions', name: '', address: '', chainId: 1, headerError: ''
    };
    private headerRequest: AbortController;

    onRenderStart(model, ctx) {
        this.updateRoute(ctx.params.addressOrName);
    }

    @mask.deco.slot()
    functionSelected(sender, query: string) {
        this.model.contractRoute.query = query;
    }

    @mask.deco.slot()
    viewNavigate() {
        const addressOrName = decodeURIComponent(location.pathname.split('/')[2]);
        this.updateRoute(addressOrName);
    }

    private updateRoute(addressOrName: string) {
        const query = location.search;
        this.model.section = location.pathname.split('/')[3] || 'functions';
        const current = this.model.contractRoute;
        if (current?.addressOrName === addressOrName && current.query === query) {
            return;
        }
        void this.loadHeader(addressOrName, query);
        // Recreate cached child views when the contract or network changes.
        this.model.contractRoute = {
            addressOrName,
            base: `/contract/${encodeURIComponent(addressOrName)}`,
            query
        };
    }

    private async loadHeader(target: string, query: string) {
        this.headerRequest?.abort();
        const request = this.headerRequest = new AbortController();
        this.model.name = target;
        this.model.address = '';
        this.model.headerError = '';
        try {
            const chain = new URLSearchParams(query).get('chain');
            const installed = await new ContractsClient().list({ signal: request.signal });
            if (request.signal.aborted) {
                return;
            }
            const pkg = installed.find(item => (item.name === target
                || item.address.toLowerCase() === target.toLowerCase()) && (!chain || item.platform === chain));
            this.model.chainId = $config.getWeb3Options((chain || pkg?.platform || 'eth') as any).chainId;
            this.model.name = pkg?.name || target;
            this.model.address = pkg?.address || (/^0x[\da-f]{40}$/i.test(target) ? target : '');
        } catch (error) {
            if (!request.signal.aborted) {
                this.model.headerError = error.message;
            }
        }
    }

    dispose() {
        this.headerRequest?.abort();
    }
}

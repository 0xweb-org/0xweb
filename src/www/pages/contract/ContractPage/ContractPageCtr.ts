import { ContractsClient, type ContractInfo } from '../../../clients/ContractsClient';
import type { AiAssistantCtr } from '../../../compos/AiAssistant/AiAssistantCtr';
import { $config } from '@dequanto/utils/$config';

export class ContractPageCtr {
    model = {
        contractRoute: null as { addressOrName: string; base: string; query: string },
        section: 'functions', name: '', address: '', chainId: 1, headerError: ''
    };
    scope = {
        contractDetails: {
            target: '', busy: false, error: '', implementation: '', chainId: 1,
            files: [] as ContractInfo['files'], path: '', content: ''
        }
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
        const details = this.scope.contractDetails;
        Object.assign(details, { target, busy: true, error: '', implementation: '', files: [], path: '', content: '' });
        this.model.name = target;
        this.model.address = '';
        this.model.headerError = '';
        try {
            const chain = new URLSearchParams(query).get('chain');
            const client = new ContractsClient();
            const installed = await client.list({ signal: request.signal });
            if (request.signal.aborted) {
                return;
            }
            const pkg = installed.find(item => (item.name === target
                || item.address.toLowerCase() === target.toLowerCase()) && (!chain || item.platform === chain));
            const platform = chain || pkg?.platform || 'eth';
            details.chainId = this.model.chainId = $config.getWeb3Options(platform as any).chainId;
            this.model.name = pkg?.name || target;
            this.model.address = pkg?.address || (/^0x[\da-f]{40}$/i.test(target) ? target : '');
            if (!this.model.address) {
                return;
            }
            const info = await client.info(this.model.address, platform, { signal: request.signal });
            if (request.signal.aborted) {
                return;
            }
            if (!pkg && info.contractName) {
                this.model.name = info.contractName;
            }
            details.implementation = info.implementation || '';
            const main = info.files.find(file => file.path.split('/').pop() === info.contractName + '.sol');
            details.files = info.files;
            details.path = (main ?? info.files[0])?.path ?? '';
            this.selectSource();
        } catch (error) {
            if (!request.signal.aborted) {
                details.error = 'Could not load contract source from the explorer.';
                if (!this.model.address) {
                    this.model.headerError = error.message;
                }
            }
        } finally {
            if (!request.signal.aborted) {
                details.busy = false;
            }
        }
    }

    @mask.deco.slotPrivate()
    selectSource() {
        const details = this.scope.contractDetails;
        details.content = details.files.find(file => file.path === details.path)?.content ?? '';
    }

    @mask.deco.slotPrivate()
    askAi() {
        const { files, busy, path, implementation } = this.scope.contractDetails;
        if (busy || !files.length) {
            return;
        }
        const { name, chainId, address } = this.model;
        const app = mask.Compo.closest(this, 'App');
        const assistant = mask.Compo.find(app, 'AiAssistant') as unknown as AiAssistantCtr;
        void assistant.open({
            type: 'contract',
            id: name,
            data: {
                name, chainId, address, implementation: implementation || undefined,
                selectedFile: path, files: files.map(({ path, content }) => ({ path, content }))
            },
            suggestedQuestions: [
                'What does this contract do and how do its main functions work?',
                'Which roles can change the contract settings, and what can they change?',
                'Which functions move assets, and what checks do they perform?'
            ]
        });
    }

    dispose() {
        this.headerRequest?.abort();
    }
}

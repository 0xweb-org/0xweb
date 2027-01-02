import { TabIndicator } from '../../../controls/ui/TabIndicator';
import { AddressIdenticon } from '../../../controls/ui/AddressIdenticon';
import { ChainLabel } from '../../contracts/ChainLabel';
import { AbiClient } from '../../../clients/AbiClient';
import type { HttpOptions } from '../../../clients/HttpClient';
import { AccountsService, type AccountAddress } from '../../../services/AccountsService';
import type { TAbiItem } from '@dequanto/types/TAbi';
import { $abiUtils } from '@dequanto/utils/$abiUtils';
import { ContractSourceTree } from './ContractSourceTree';
import { ContractsClient, type ContractInfo } from '../../../clients/ContractsClient';
import type { AiAssistantCtr } from '../../../compos/AiAssistant/AiAssistantCtr';
import { $config } from '@dequanto/utils/$config';

export class ContractPageCtr {
    model = {
        contractRoute: null as { addressOrName: string; base: string; query: string },
        platform: '', network: '', icon: '',
        standard: '', missingAbi: false, showStandards: false,
        section: 'functions', name: '', address: '', chainId: 1, headerError: ''
    };
    scope = {
        contractDetails: {
            target: '', busy: false, error: '', implementation: '', chainId: 1,
            files: [] as ContractInfo['files'], path: '', content: '',
            tree: null as ReturnType<typeof ContractSourceTree.create>, relativePath: ''
        }
    };
    private sourceDeferred = false;
    private recorded = false;
    private header: Promise<void>;
    private headerRequest: AbortController;

    @mask.deco.refElement('.contract-tabs')
    private nav: HTMLElement;
    private detachIndicator: () => void;

    onRenderEnd() {
        this.detachIndicator = TabIndicator.attach(this.nav);
    }

    onRenderStart(model, ctx) {
        this.updateRoute(decodeURIComponent(ctx.params.addressOrName));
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
            if (this.sourceDeferred && this.model.section === 'code') {
                this.header = this.loadHeader(addressOrName, query);
            }
            return;
        }
        this.model.standard = new URLSearchParams(query).get('abi')?.trim() || '';
        this.model.missingAbi = false;
        this.model.showStandards = false;
        this.recorded = false;
        this.header = this.loadHeader(addressOrName, query);
        // Recreate cached child views when the contract or network changes.
        this.model.contractRoute = {
            addressOrName,
            base: `/c/${encodeURIComponent(addressOrName)}`,
            query
        };
    }

    async loadContext(target: string, options: HttpOptions) {
        const requested = new URLSearchParams(location.search).get('chain');
        const installed = await new ContractsClient().list(options);
        const pkg = installed.find(item => (item.name === target || item.address.toLowerCase() === target.toLowerCase())
            && (!requested || item.platform === requested));
        const chain = requested || pkg?.platform || 'eth';
        const chainId = $config.getWeb3Options(chain as any).chainId;
        const address = pkg?.address || target;
        const abi = await this.loadAbi(pkg?.name || target, address, chain, options);
        return { address, chain, chainId, abi };
    }

    async loadAbi(target: string, address: string, platform: string, options: HttpOptions) {
        const { standard } = this.model;
        if (standard) {
            if (!AccountsService.validAddress(address) || !/^[a-z0-9_]+$/i.test(standard)) {
                throw new Error('Provide a contract address and valid standard ABI ID.');
            }
            const item = await new AbiClient().standard(standard);
            return item.abi;
        }

        let abi: TAbiItem[];
        try {
            abi = await new ContractsClient().abi(target, platform, options);
            if (!abi?.length) {
                throw new Error('No ABI returned for this contract.');
            }
        } catch (error) {
            if (!options.signal?.aborted && AccountsService.validAddress(address)
                && /no abi|abi (?:was )?(?:not found|unavailable)|(?:source code|contract) (?:is )?not verified|unverified contract/i.test(error.message)) {
                this.model.missingAbi = true;
            }
            throw error;
        }
        if (!options.signal?.aborted) {
            this.model.missingAbi = false;
            if (!this.recorded && AccountsService.validAddress(address)) {
                this.recorded = true;
                void this.rememberContract(address, platform, abi, this.headerRequest.signal);
            }
        }
        return abi;
    }

    @mask.deco.slotPrivate()
    toggleStandards() {
        this.model.showStandards = !this.model.showStandards;
    }

    @mask.deco.slot()
    openStandard(event, id: string) {
        const url = new URL(location.href);
        url.searchParams.set('abi', id);
        url.searchParams.delete('fn');
        ruta.navigate(url.pathname + url.search);
    }

    private async rememberContract(address: AccountAddress, platform: string, abi: TAbiItem[], signal: AbortSignal) {
        try {
            const accounts = new AccountsService();
            const saved = accounts.list().find(item => item.platform === platform
                && item.address.toLowerCase() === address.toLowerCase());
            if (saved) {
                accounts.remember(saved);
                return;
            }
            const target = this.scope.contractDetails.target;
            const account = { type: 'contract' as const, address, platform };
            const fallback = AccountsService.validAddress(this.model.name)
                ? address.slice(0, 6) + '…' + address.slice(-4) : this.model.name;
            // Keep the visit even when the user leaves before metadata resolves.
            accounts.remember({ ...account, name: fallback });
            if (AccountsService.validAddress(target)) {
                const client = new ContractsClient();
                for (const method of ['symbol', 'name']) {
                    if (signal.aborted || !abi.some(item => item.type === 'function' && item.name === method
                        && !item.inputs?.length && item.outputs?.length === 1 && item.outputs[0].type === 'string'
                        && $abiUtils.isReadMethod(item))) {
                        continue;
                    }
                    const signature = 'function ' + method + '() view returns (string)';
                    const label = await client.read(address, signature, platform, [], { signal }).catch(() => null);
                    if (!signal.aborted && typeof label === 'string' && label.trim()) {
                        accounts.remember({ ...account, name: label.trim() });
                        return;
                    }
                }
            }
            await this.header;
            if (!signal.aborted && this.model.name !== target && this.model.name !== fallback) {
                accounts.remember({ ...account, name: this.model.name });
            }
        } catch (error) {
            console.warn('Could not update recent contracts', error);
        }
    }

    private async loadHeader(target: string, query: string) {
        this.sourceDeferred = !!this.model.standard && this.model.section !== 'code';
        this.headerRequest?.abort();
        const request = this.headerRequest = new AbortController();
        const details = this.scope.contractDetails;
        Object.assign(details, { target, busy: true, error: '', implementation: '', files: [], path: '', content: '', tree: null, relativePath: '' });
        this.model.name = target;
        this.model.address = '';
        this.model.platform = '';
        this.model.network = '';
        this.model.icon = AddressIdenticon.toDataUrl(target);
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
            this.model.platform = platform;
            this.model.network = ChainLabel.name(platform);
            this.model.name = pkg?.name || target;
            this.model.address = pkg?.address || (/^0x[\da-f]{40}$/i.test(target) ? target : '');
            if (AccountsService.validAddress(this.model.address)) {
                this.model.icon = AddressIdenticon.toDataUrl(this.model.address);
            }
            if (!this.model.address || this.sourceDeferred) {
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
            details.files = info.files;
            if (info.files.length) {
                if (!this.recorded && ['code', 'storage'].includes(this.model.section) && AccountsService.validAddress(this.model.address)) {
                    this.recorded = true;
                    void this.rememberContract(this.model.address, platform, [], request.signal);
                }
                details.tree = ContractSourceTree.create(info.files, info.contractName || this.model.name);
                this.selectSource(null, details.tree.selected);
            }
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
    filterSources() {
        const { tree, relativePath } = this.scope.contractDetails;
        ContractSourceTree.filter(tree, relativePath);
    }

    @mask.deco.slotPrivate()
    selectSource(event: Event, index: number) {
        const details = this.scope.contractDetails;
        const file = details.files[index];
        details.path = file.path;
        details.relativePath = details.tree.paths[index];
        details.content = file.content;
        const code = (event?.currentTarget as HTMLElement)?.closest('.contract-sources')?.querySelector('.contract-source');
        code?.scrollTo(0, 0);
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
        this.detachIndicator?.();
        this.headerRequest?.abort();
    }
}

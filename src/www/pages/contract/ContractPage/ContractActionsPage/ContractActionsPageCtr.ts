import type { ContractPageCtr } from '../ContractPageCtr';
import { $config } from '@dequanto/utils/$config';
import { ContractsClient } from '../../../../clients/ContractsClient';
import { HttpClient } from '../../../../clients/HttpClient';
import { ActionResolver } from '../../../../services/ActionResolver';
import type { IAction, IActionGroup } from '../../../../../models/IAction';

type Choice = IAction & { key: string };

type Group = { standard: string, actions: Choice[] };

export class ContractActionsPageCtr {
    private groups: Group[] = [];
    model = {
        busy: true, error: '', address: '', chain: '', chainId: 0,
        search: '', groups: [] as Group[],
        selected: null as Choice
    };
    scope = { page: this.model };
    private abort = new AbortController();

    onRenderStart(model, ctx) {
        void this.load(decodeURIComponent(ctx.params.addressOrName));
    }

    private async load(target: string) {
        const m = this.model;
        const client = new ContractsClient();
        const options = { signal: this.abort.signal };
        try {
            const chain = new URLSearchParams(location.search).get('chain');
            const [installed, groups] = await Promise.all([
                client.list(options),
                new HttpClient().get<IActionGroup[]>('/actions', options)
            ]);
            const pkg = installed.find(item => (item.name === target || item.address.toLowerCase() === target.toLowerCase())
                && (!chain || item.platform === chain));
            m.chain = chain || pkg?.platform || 'eth';
            m.chainId = $config.getWeb3Options(m.chain as any).chainId;
            m.address = pkg?.address || target;
            const page = mask.Compo.closest(this, 'ContractPage') as unknown as ContractPageCtr;
            const abi = await page.loadAbi(pkg?.name || target, m.address, m.chain, options);
            if (options.signal.aborted) {
                return;
            }
            this.groups = groups.map(group => ({
                standard: group.standard,
                actions: group.actions.filter(item => ActionResolver.matches(item, abi))
                    .map(item => ({ ...item, key: group.id + '/' + item.id }))
            })).filter(group => group.actions.length);
            this.filter();
            m.selected = m.groups[0]?.actions[0];
        } catch (error) {
            m.error = error.message;
        } finally {
            m.busy = false;
        }
    }

    @mask.deco.slotPrivate()
    filter() {
        const search = this.model.search.trim().toLowerCase();
        this.model.groups = this.groups.map(group => ({
            standard: group.standard,
            actions: group.actions.filter(item => (group.standard + ' ' + item.name).toLowerCase().includes(search))
        })).filter(group => group.actions.length);
    }

    @mask.deco.slotPrivate()
    select(_event, action: Choice) {
        this.model.selected = action;
    }

    dispose() {
        this.abort.abort();
    }
}

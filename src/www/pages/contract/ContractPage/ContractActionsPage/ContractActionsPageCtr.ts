import type { ContractPageCtr } from '../ContractPageCtr';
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
        const options = { signal: this.abort.signal };
        try {
            const page = mask.Compo.closest(this, 'ContractPage') as unknown as ContractPageCtr;
            const [{ address, chain, chainId, abi }, groups] = await Promise.all([
                page.loadContext(target, options),
                new HttpClient().get<IActionGroup[]>('/actions', options)
            ]);
            Object.assign(m, { address, chain, chainId });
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

import memd from 'memd';
import type { IActionGroup } from '../../models/IAction';
import type { IContractApp } from '../../models/IContractApp';
import { HttpClient } from './HttpClient';
import { AbiClient } from './AbiClient';

export type CatalogKind = 'standards' | 'actions' | 'apps';

export class CatalogClient {
    @memd.deco.memoize({ clearOnReject: true })
    actions() {
        return new HttpClient().get<IActionGroup[]>('/actions');
    }

    @memd.deco.memoize({ clearOnReject: true })
    apps() {
        return new HttpClient().get<IContractApp[]>('/apps');
    }

    async list(kind: CatalogKind) {
        if (kind === 'actions') {
            const groups = await this.actions();
            return groups.flatMap(group => group.actions.map(action => ({
                id: group.id + '.' + action.id,
                name: group.standard + ' / ' + action.name,
                description: action.description
            })));
        }
        if (kind === 'apps') {
            return this.apps();
        }
        return new AbiClient().standards();
    }
}

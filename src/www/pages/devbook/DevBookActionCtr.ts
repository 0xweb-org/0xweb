import { HttpClient } from '../../clients/HttpClient';
import type { IActionGroup, IAction } from '../../../models/IAction';

export class DevBookActionCtr {
    model = { action: null as IAction, error: '' };

    async onRenderStart() {
        try {
            const groups = await new HttpClient().get<IActionGroup[]>('/actions');
            this.model.action = groups.find(group => group.id === 'erc4626')?.actions.find(item => item.id === 'deposit');
            if (!this.model.action) {
                throw new Error('ERC4626 deposit action unavailable.');
            }
        } catch (error) {
            this.model.error = error.message;
        }
    }
}

import { HttpClient } from '../../clients/HttpClient';
import type { IIntentTemplateGroup, IIntentTemplate } from '../../../models/IIntentTemplate';

export class DevBookIntentTemplateCtr {
    model = { template: null as IIntentTemplate, error: '' };

    async onRenderStart() {
        try {
            const groups = await new HttpClient().get<IIntentTemplateGroup[]>('/intent-templates');
            this.model.template = groups.find(group => group.id === 'erc4626')?.templates.find(item => item.id === 'deposit');
            if (!this.model.template) {
                throw new Error('ERC4626 deposit template unavailable.');
            }
        } catch (error) {
            this.model.error = error.message;
        }
    }
}

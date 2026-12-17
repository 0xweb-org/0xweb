import { Config } from '@dequanto/config/Config';
import type { IConfigData } from '@dequanto/config/interface/IConfigData';
import { HttpClient } from '../clients/HttpClient';

export class WebConfigService {
    constructor(private readonly http = new HttpClient()) {}

    async load(): Promise<void> {
        if (localStorage.getItem('0xweb/config') == null) {
            const config = await this.http.get<Partial<IConfigData>>('/config');
            localStorage.setItem('0xweb/config', JSON.stringify(config));
        }
        const config = await Config.fetch();
    }
}

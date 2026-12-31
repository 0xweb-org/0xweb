import { ChainConfig } from '@core/utils/ChainConfig';
import type { IConfigData } from '@dequanto/config/interface/IConfigData';
import { HttpClient } from '../clients/HttpClient';

type WebConfig = Partial<IConfigData> & { public?: boolean };

export class WebConfigService {
    static isPublic = false;

    constructor(private readonly http = new HttpClient()) {}

    async load(): Promise<void> {
        const key = '0xweb/config';
        let config: WebConfig = JSON.parse(localStorage.getItem(key) ?? 'null');
        // Refresh caches created before the server mode was recorded.
        if (typeof config?.public !== 'boolean') {
            config = await this.http.get<WebConfig>('/config');
            config.public = config.public === true;
            localStorage.setItem(key, JSON.stringify(config));
        }
        WebConfigService.isPublic = config.public;
        await ChainConfig.fetch();
    }
}

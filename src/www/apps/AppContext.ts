import { $config } from '@dequanto/utils/$config';
import { AccountsService } from '../services/AccountsService';

export namespace AppContext {
    export function resolve(chain: string) {
        const labels = new Map<string, string>();
        const network = $config.get(`blockchainExplorer.${chain}`);
        const url = network?.www ?? network?.url;
        const explorer = typeof url === 'string' && /^https?:\/\//.test(url) ? url.replace(/\/+$/, '') : '';
        try {
            for (const account of new AccountsService().list()) {
                if (account.platform === chain || (!account.platform && !labels.has(account.address.toLowerCase()))) {
                    labels.set(account.address.toLowerCase(), account.name);
                }
            }
        } catch {
            // Local address book labels are optional.
        }
        return { explorer, labels };
    }
}

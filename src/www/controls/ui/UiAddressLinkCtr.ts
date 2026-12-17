import { $fmt } from '@core/utils/$fmt';
import { $config } from '@dequanto/utils/$config';



export class UiAddressLinkCtr {


    @mask.deco.attr()
    address: string;

    @mask.deco.attr({ default: 1, type: 'number' })
    chain: number;

    @mask.deco.attr({ default: false, type: 'boolean' })
    short: boolean;

    copyHint = 'Copy address';
    copyFeedback = false;
    private copyTimer: ReturnType<typeof setTimeout>;
    private disposed = false;

    @mask.deco.slotPrivate()
    async copyAddress() {
        if (!this.address) {
            return;
        }
        clearTimeout(this.copyTimer);
        let message: string;
        try {
            await navigator.clipboard.writeText(this.address);
            message = 'Copied!';
        } catch {
            message = 'Unable to copy address';
        }
        if (this.disposed) {
            return;
        }
        this.copyHint = message;
        this.copyFeedback = true;
        this.copyTimer = setTimeout(() => {
            this.copyFeedback = false;
            this.copyHint = 'Copy address';
        }, 2000);
    }

    dispose() {
        this.disposed = true;
        clearTimeout(this.copyTimer);
    }

    getExplorerHint(chain: string | number = 1): string {
        const url = this.getUrl('address', chain);
        if (!url) {
            return 'Explorer unavailable';
        }
        const host = new URL(url).hostname;
        const names = { 'etherscan.io': 'Etherscan', 'bscscan.com': 'BscScan', 'polygonscan.com': 'PolygonScan', 'arbiscan.io': 'Arbiscan', 'basescan.org': 'BaseScan' };
        return 'View on ' + (names[host] ?? (host.endsWith('.etherscan.io') ? 'Etherscan' : host));
    }

    getUrl(address: string, chain: string | number = 1): string | null {
        if (!address) {
            return null;
        }
        let base = 'https://etherscan.io';
        if (chain != null && Number(chain) !== 1) {
            try {
                const explorer = $config.getExplorerOptions(Number(chain)) as { url?: string; www?: string; host?: string };
                base = explorer.url ?? explorer.www ?? explorer.host;
            } catch {
                return null;
            }
        }
        if (!base || !/^https?:\/\//.test(base)) {
            return null;
        }
        return base.replace(/\/+$/, '') + '/address/' + encodeURIComponent(address);
    }

    getLabel(address: string, short: boolean | string): string {
        if (!address) {
            return '';
        }
        if (short != null && short !== false && short !== 'false' && address.length > 14) {
            return $fmt.addressAbbr(address);
        }
        return address;
    }
}

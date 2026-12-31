export namespace ChainLabel {
    const labels: Record<string, string> = {
        eth: 'Ethereum', bsc: 'BNB Chain', xdai: 'Gnosis', celo: 'Celo', heco: 'HECO'
    };

    export function name(platform: string) {
        return platform.split(':').map(part => labels[part] ?? part.charAt(0).toUpperCase() + part.slice(1)).join(' ');
    }
}

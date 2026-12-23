import { FunctionFragment } from '@dequanto/abi/fragments';

export class DevBookTimeseriesCtr {
    @mask.deco.attr({ default: 'supply' })
    example: string;
    model = {
        address: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
        abi: FunctionFragment.from('function totalSupply() view returns (uint256)').toJSON(),
        example: 'supply', title: 'USDC totalSupply()', from: null as Date, to: null as Date, interval: '6h', args: [] as string[]
    };

    onRenderStart() {
        const example = this.example;
        if (example !== 'pauser' && example !== 'balancer') {
            return;
        }
        const to = new Date();
        const from = new Date(to);
        from.setDate(1);
        from.setFullYear(from.getFullYear() - 1);
        from.setDate(Math.min(to.getDate(), new Date(from.getFullYear(), from.getMonth() + 1, 0).getDate()));
        Object.assign(this.model, {
            example: 'pauser', title: 'USDC pauser()', from, to, interval: '1month',
            abi: FunctionFragment.from('function pauser() view returns (address)').toJSON()
        });
        if (example === 'balancer') {
            Object.assign(this.model, {
                example, title: 'Balancer getPoolTokenInfo()', address: '0xBA12222222228d8Ba445958a75a0704d566BF2C8',
                abi: FunctionFragment.from('function getPoolTokenInfo(bytes32 poolId, address token) view returns (uint256 cash, uint256 managed, uint256 lastChangeBlock, address assetManager)').toJSON(),
                args: [
                    '0x5c6ee304399dbdb9c8ef030ab642b10820db8f56000200000000000000000014',
                    '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2'
                ]
            });
        }
    }
}

import { DevBookTxTracesData } from './DevBookTxTracesData';

export class DevBookTxTracesCtr {
    model = {
        tx: {
            chainId: 1,
            // The supplied trace does not include the transaction sender.
            hash: '0x7e586933aab77bff98a356f72688537bd56923ec833ddb7283fbe0a34e069a7d',
            from: '0x41794b20f4805dd2cebbc8689705208d3beb5768',
            to: DevBookTxTracesData.result.call.to,
            data: DevBookTxTracesData.result.call.input
        },
        result: DevBookTxTracesData.result
    };
}

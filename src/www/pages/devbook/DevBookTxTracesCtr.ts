import { DevBookTxTracesData } from './DevBookTxTracesData';

export class DevBookTxTracesCtr {
    model = {
        tx: {
            chainId: 1,
            // The supplied trace does not include the transaction sender.
            from: '',
            to: DevBookTxTracesData.result.call.to,
            data: DevBookTxTracesData.result.call.input
        },
        result: DevBookTxTracesData.result
    };
}

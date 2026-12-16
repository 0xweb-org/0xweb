import { TTransactionDetails, TxDetailsLoader } from '@core/services/TxDetailsLoader';
import { IWeb3Client } from '@dequanto/clients/interfaces/IWeb3Client';
import { Web3ClientFactory } from '@dequanto/clients/Web3ClientFactory';
import { BlockchainExplorerFactory } from '@dequanto/explorer/BlockchainExplorerFactory';
import { HardhatProvider } from '@dequanto/hardhat/HardhatProvider';

export class TxPageCtr {

    model: {
        client?: IWeb3Client
        info?: TTransactionDetails
    } = {}

    async onRenderStart (model, ctx) {
        let { chain, hash } = ctx.params;
        let client = await Web3ClientFactory.getAsync(chain, {
            endpoints: [
                { url: 'https://1rpc.io/eth' },
            ]
        });

        let explorer = await BlockchainExplorerFactory.getAsync(chain);

        let loader = new TxDetailsLoader(client, explorer, console);
        let info = await loader.getTx(hash);

        this.model.client = client;
        this.model.info = info;

        // let tx = null;
        // let receipt = null;
        // if (tx == null) {
        //     tx = await client.getTransaction(hash);
        //     if (tx == null) {
        //         return null;
        //     }
        // }
        // if (receipt == null) {
        //     receipt = await client.getTransactionReceipt(hash);
        // }
        // console.log(tx, receipt);
        // this.model.tx = tx;
        // this.model.receipt = receipt;

        // let hh = new HardhatProvider();
        // let hhClient = await hh.client();
        // let block = await hhClient.getBlockNumber();
        // console.log(`Block: ${block}`);
    }
}

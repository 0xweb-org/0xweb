import { Web3ClientFactory } from '@dequanto/clients/Web3ClientFactory'
import { TAddress } from '@dequanto/models/TAddress'
import { $http } from '@dequanto/utils/$http'


type TContractInfo = {
    platform: string
    address: TAddress
    name: string
    contractName: string
    main: string
}

export class ContractsPageCtr {

    model: TContractInfo[]

    @mask.deco.slotPrivate()
    async showContract (event, info: TContractInfo) {
        console.log(`Main`, info);
    }

    async onRenderStart () {
        let { data } = await $http.get<TContractInfo[]>('/api/c/list');
        this.model = data;
    }
}

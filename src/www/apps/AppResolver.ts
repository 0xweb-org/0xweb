import { AppStreams } from '../../models/AppStreams';
import type { IContractApp } from '../../models/IContractApp';
import type { TAbiItem } from '@dequanto/types/TAbi';
import { EventFragment } from '@dequanto/abi/fragments';
import { ActionResolver } from '../services/ActionResolver';

export interface AppContract {
    address: string;
    chain: string;
    chainId: number;
    abi: TAbiItem[];
}

export namespace AppResolver {
    export function resolve(abi: TAbiItem[], apps: IContractApp[]): string[] {
        const events = new Set(abi.filter(item => item.type === 'event')
            .map(item => EventFragment.from(item).format('sighash')));
        return apps.filter(app => ActionResolver.matches(app, abi)
            && AppStreams.signatures(app).every(event => events.has(event))
        ).map(app => app.id);
    }
}

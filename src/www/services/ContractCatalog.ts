import memd from 'memd';
import type { TAbiItem } from '@dequanto/types/TAbi';
import { FunctionFragment, EventFragment } from '@dequanto/abi/fragments';
import type { IAction } from '../../models/IAction';
import type { IContractApp } from '../../models/IContractApp';
import { AppStreams } from '../../models/AppStreams';
import { AppResolver } from '../apps/AppResolver';
import { AbiClient } from '../clients/AbiClient';
import { CatalogClient } from '../clients/CatalogClient';
import { ActionResolver } from './ActionResolver';

export class ContractCatalog {
    private client = new CatalogClient();
    private action: string;
    private app: string;

    constructor(readonly abi: TAbiItem[], params: URLSearchParams, readonly unverified = false) {
        this.action = params.get('action');
        this.app = params.get('app');
    }

    static async fallback(params: URLSearchParams) {
        const client = new CatalogClient();
        const app = params.get('app');
        const [groupId, actionId] = (params.get('action') || '').split('.');
        let fallback: string | TAbiItem[];
        if (app) {
            fallback = (await client.apps()).find(item => item.id === app)?.defaultAbi;
        } else {
            const group = (await client.actions()).find(item => item.id === groupId);
            fallback = group?.actions.find(item => item.id === actionId)?.defaultAbi ?? group?.defaultAbi;
        }
        let abi = Array.isArray(fallback) ? fallback : [];
        if (typeof fallback === 'string') {
            try {
                abi = (await new AbiClient().standard(fallback)).abi;
            } catch {
                // An optional interface must not prevent opening the selected entry.
            }
        }
        return new ContractCatalog(abi, params, true);
    }

    @memd.deco.memoize({ perInstance: true, clearOnReject: true })
    async actions() {
        const groups = await this.client.actions();
        return groups.map(group => ({
            standard: group.standard,
            actions: group.actions.filter(item =>
                this.unverified && this.requested(group.id, item.id) || ActionResolver.matches(item, this.abi)
            ).map(item => ({ ...item, key: group.id + '.' + item.id }))
        })).filter(group => group.actions.length);
    }

    @memd.deco.memoize({ perInstance: true, clearOnReject: true })
    async apps() {
        const apps = await this.client.apps();
        const ids = new Set(AppResolver.resolve(this.abi, apps));
        return apps.filter(app => ids.has(app.id) || this.unverified && app.id === this.app).map(app => ({
            ...app,
            actions: app.actions.filter(action => !this.abi.length || ActionResolver.matches(action, this.abi))
        }));
    }

    async selectedAction() {
        const actions = (await this.actions()).flatMap(group => group.actions);
        if (!this.action) {
            return actions[0];
        }
        const selected = actions.find(item => item.key === this.action || item.key.startsWith(this.action + '.'));
        if (selected) {
            return selected;
        }
        const groups = await this.client.actions();
        const requested = groups.flatMap(group => group.actions.filter(item => this.requested(group.id, item.id)));
        if (!requested.length) {
            throw new Error('Unknown action "' + this.action + '".');
        }
        throw new Error(requested.map(item => this.mismatch('action', item)).join('\n\n'));
    }

    async selectedApp() {
        const apps = await this.apps();
        if (!this.app) {
            return apps[0];
        }
        const selected = apps.find(item => item.id === this.app);
        if (selected) {
            return selected;
        }
        const app = (await this.client.apps()).find(item => item.id === this.app);
        if (!app) {
            throw new Error('Unknown app "' + this.app + '".');
        }
        throw new Error(this.mismatch('app', app, AppStreams.signatures(app)));
    }

    private requested(group: string, id: string) {
        return this.action === group || this.action === group + '.' + id;
    }

    private mismatch(kind: string, item: Pick<IAction, 'name' | 'requires' | 'excludes'>, events: string[] = []) {
        const functions = new Set(this.abi.filter(entry => entry.type === 'function')
            .map(entry => FunctionFragment.from(entry).format('sighash')));
        const emitted = new Set(this.abi.filter(entry => entry.type === 'event')
            .map(entry => EventFragment.from(entry).format('sighash')));
        const lines = ['The contract ABI does not satisfy the requirements for the ' + item.name + ' ' + kind + '.', 'Required functions'];
        for (const signature of item.requires) {
            lines.push(signature + (functions.has(signature) ? '' : ' (missing)'));
        }
        for (const signature of item.excludes ?? []) {
            if (functions.has(signature)) {
                lines.push('Incompatible function: ' + signature);
            }
        }
        const missing = events.filter(signature => !emitted.has(signature));
        if (missing.length) {
            lines.push('Missing events', ...missing);
        }
        return lines.join('\n');
    }
}

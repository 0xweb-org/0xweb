import { AccessControlData } from '../../src/www/apps/list/AccessControlApp/AccessControlData';
import { UTest } from 'atma-utest';
import { $contract } from '@dequanto/utils/$contract';
import { EventsPipeline } from '../../src/www/apps/streams/EventsPipeline';
import { TimelockData } from '../../src/www/apps/list/TimelockApp/TimelockData';
import { AppStreams } from '@core/models/AppStreams';
import { ActionsService } from '@core/services/ActionsService';
import { TimelockExecution } from '../../src/www/apps/list/TimelockApp/TimelockExecution';
import { ActionResolver } from '../../src/www/services/ActionResolver';
import { Web3ClientFactory } from '@dequanto/clients/Web3ClientFactory';
import { $abiUtils } from '@dequanto/utils/$abiUtils';

UTest.create({
    async 'prepare a salted execution and distinguish a one-call batch'() {
        const address = '0x' + '1'.repeat(40);
        const target = '0x' + '2'.repeat(40);
        const predecessor = '0x' + '3'.repeat(64);
        const salt = '0x' + '4'.repeat(64);
        const value = '123456789012345678901';
        const data = '0xabcd';
        const original = Web3ClientFactory.getAsync;
        try {
            for (const batch of [false, true]) {
                const method = batch ? 'executeBatch' : 'execute';
                const types = batch ? 'address[],uint256[],bytes[]' : 'address,uint256,bytes';
                const signature = method + '(' + types + ',bytes32,bytes32)';
                const args = batch ? [[target], [value], [data]] : [target, value, data];
                const calldata = $abiUtils.serializeMethodCallData($abiUtils.parseAbi('function ' + signature), [...args, predecessor, salt]);
                const id = $contract.keccak256('0x' + calldata.slice(10));
                const row = TimelockData.operation([{
                    event: 'CallScheduled',
                    transactionHash: '0x' + '5'.repeat(64),
                    params: { id, index: 0, target, value, data, predecessor, delay: 0 }
                } as any]);
                Web3ClientFactory.getAsync = async () => ({
                    getTransactionReceipt: async () => ({
                        logs: [{
                            address,
                            topics: [$contract.keccak256('CallSalt(bytes32,bytes32)'), id],
                            data: salt
                        }]
                    })
                } as any);
                const action = await TimelockExecution.prepare({
                    address,
                    chain: 'eth',
                    chainId: 1,
                    abi: [$abiUtils.parseAbi('function ' + signature)]
                }, row);
                const prepared = await ActionResolver.prepare(action, address, 1, null);
                const { calls } = await prepared.preview();
                eq_(calls[0].data, calldata);
            }
        } finally {
            Web3ClientFactory.getAsync = original;
        }
    },

    async 'replay schedule generations and role changes in blockchain order'() {
        const apps = await new ActionsService().apps();
        const app = apps.find(item => item.id === 'timelock');
        const access = apps.find(item => item.id === 'access-control');
        const signatures = [...AppStreams.signatures(app), ...AppStreams.signatures(access)];
        eq_(signatures.length, 6);
        const account = '0x' + '1'.repeat(40);
        const role = $contract.keccak256('EXECUTOR_ROLE');
        const id = '0x' + 'a'.repeat(64);
        const event = (name: string, logIndex: number, params: object) => ({
            event: name,
            topic0: $contract.keccak256(signatures.find(signature => signature.startsWith(name + '('))),
            blockNumber: 40,
            transactionHash: '0x' + String(logIndex).padStart(64, '0'),
            logIndex,
            params
        } as any);
        const scheduled = (index: number, delay: number) => event('CallScheduled', index, {
            id,
            index: 0,
            target: account,
            delay,
            predecessor: '0x' + '0'.repeat(64),
            value: 0,
            data: '0x'
        });
        const member = {
            role,
            account
        };
        const logs = [
            event('CallExecuted', 5, { id }),
            scheduled(1, 100),
            event('Cancelled', 2, { id }),
            scheduled(4, 200),
            event('RoleRevoked', 7, member),
            event('RoleGranted', 6, member),
            event('RoleGranted', 8, {
                role,
                account: '0x' + '0'.repeat(40)
            })
        ];
        const lists = EventsPipeline.process(logs, app.streams, {
            'timelock.operations': TimelockData.operation
        });
        const operations = lists.get('$streams.events.operations');
        eq_(operations.length, 1);
        deepEq_(operations[0].events.map(log => log.event), ['CallScheduled', 'Cancelled', 'CallScheduled', 'CallExecuted']);
        eq_(operations[0].delay, 200);
        eq_(operations[0].calls.length, 1);
        const accessLists = EventsPipeline.process(logs, access.streams, {});
        const roles = AccessControlData.roles(accessLists.get('$streams.events.roles'));
        const changes = AccessControlData.changes(accessLists.get('$streams.events.changes'), '');
        deepEq_(changes.map(change => change.label), ['Granted', 'Revoked', 'Granted']);
        eq_(roles.length, 1);
        eq_(roles[0].name, 'EXECUTOR_ROLE');
        eq_(roles[0].members.length, 1);
        eq_(roles[0].members[0].address, '0x' + '0'.repeat(40));
    }
});

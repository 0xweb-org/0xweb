import { Web3ClientFactory } from '@dequanto/clients/Web3ClientFactory';
import { $abiUtils } from '@dequanto/utils/$abiUtils';
import { $contract } from '@dequanto/utils/$contract';
import type { TEth } from '@dequanto/models/TEth';
import type { IAction } from '../../../../models/IAction';
import { ActionResolver } from '../../../services/ActionResolver';
import type { AppContract } from '../../AppResolver';
import type { TimelockData } from './TimelockData';

type Operation = ReturnType<typeof TimelockData.operation>;

export namespace TimelockExecution {
    const single = 'address,uint256,bytes,bytes32,bytes32';
    const batch = 'address[],uint256[],bytes[],bytes32,bytes32';

    export async function prepare(contract: AppContract, row: Operation): Promise<IAction> {
        const action = resolve(row, '0x' + '0'.repeat(64)) ?? resolve(row, await loadSalt(contract, row));
        if (!action) {
            throw new Error('The reconstructed calls do not match the scheduled operation ID.');
        }
        if (!ActionResolver.matches(action, contract.abi)) {
            throw new Error('Missing execution function in the contract ABI: ' + action.requires[0]);
        }
        return action;
    }

    function resolve(row: Operation, salt: string) {
        const { calls, predecessor, id } = row;
        // A scheduleBatch with one call has a different ID from schedule.
        for (const types of calls.length === 1 ? [single, batch] : [batch]) {
            const isBatch = types === batch;
            const args = isBatch ? {
                targets: calls.map(call => call.target),
                values: calls.map(call => call.value),
                payloads: calls.map(call => call.data),
                predecessor,
                salt
            } : {
                target: calls[0].target,
                value: calls[0].value,
                data: calls[0].data,
                predecessor,
                salt
            };
            const encoded = $abiUtils.encode(types.split(','), Object.values(args));
            if ($contract.keccak256(encoded) !== id.toLowerCase()) {
                continue;
            }
            const method = isBatch ? 'executeBatch' : 'execute';
            const inputs = types.split(',').map((type, i) => type + ' ' + Object.keys(args)[i]);
            return {
                id: method,
                name: isBatch ? 'Execute batch' : 'Execute operation',
                description: 'Operation ' + id + '. Any ETH forwarded to targets comes from the Timelock balance.',
                requires: [method + '(' + types + ')'],
                transactions: [{
                    to: '$contract',
                    abi: 'function ' + method + '(' + inputs.join(', ') + ') payable',
                    args: Object.fromEntries(Object.entries(args).map(([name, value]) => [
                        name, Array.isArray(value) ? JSON.stringify(value) : value
                    ]))
                }]
            };
        }
    }

    async function loadSalt(contract: AppContract, row: Operation) {
        if (!/^0x[0-9a-f]{64}$/i.test(row.scheduleHash)) {
            throw new Error('Missing scheduling transaction hash.');
        }
        const hash = row.scheduleHash as TEth.Hex;
        const client = await Web3ClientFactory.getAsync(contract.chainId);
        const receipt = await client.getTransactionReceipt(hash);
        const topic = $contract.keccak256('CallSalt(bytes32,bytes32)');
        const address = contract.address.toLowerCase();
        const event = receipt?.logs.find(log => log.address.toLowerCase() === address
            && log.topics[0]?.toLowerCase() === topic && log.topics[1]?.toLowerCase() === row.id.toLowerCase());
        if (event) {
            return event.data;
        }
        // Older controllers omit CallSalt. Both scheduling methods encode salt in the fifth word.
        const tx = await client.getTransaction(hash);
        const input = tx?.input;
        if (tx?.to?.toLowerCase() === address && input?.length >= 10 + 6 * 64 && [
            $contract.keccak256('schedule(' + single + ',uint256)').slice(0, 10),
            $contract.keccak256('scheduleBatch(' + batch + ',uint256)').slice(0, 10)
        ].includes(input.slice(0, 10))) {
            return '0x' + input.slice(10 + 4 * 64, 10 + 5 * 64);
        }
        throw new Error('Could not recover the operation salt from the scheduling transaction.');
    }
}

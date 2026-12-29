import { $abiUtils } from '@dequanto/utils/$abiUtils';
import { $contract } from '@dequanto/utils/$contract';
import { $hex } from '@dequanto/utils/$hex';
import { config } from '@dequanto/config/Config';
import type { TEth } from '@dequanto/models/TEth';
import type { IIntentSubmission, TIntentAccount } from '@dequanto/txs/agents/IntentsAgent';
import type { SafeServiceTypes } from '@dequanto/safe/types/SafeServiceTypes';
import { HttpClient } from '../../clients/HttpClient';

type Call = { to: TEth.Address, data: TEth.Hex, value: string };
type Provider = { request(params: { method: string, params?: unknown[] }): Promise<any> };

export interface PreparedAction {
    label: string;
    state: IIntentSubmission;
    tx?: Call;
    sign?: () => Promise<void>;
    mined?: TEth.Hex;
    waiting?: boolean;
    nonce?: number;
    minimum?: number;
}

export namespace IntentPlan {
    const zero = ('0x' + '00'.repeat(20)) as TEth.Address;
    const empty = ('0x' + '00'.repeat(32)) as TEth.Hex;
    const encode = $abiUtils.serializeMethodCallData;

    export async function prepare(provider: Provider, chain: string, chainId: number, wallet: TEth.Address,
        account: TIntentAccount, calls: Call[], prior?: IIntentSubmission, delay?: number, salt?: TEth.Hex, predecessor?: TEth.Hex
    ): Promise<PreparedAction> {
        if (calls.some(x => !/^0x[0-9a-f]{40}$/i.test(x.to) || !/^0x(?:[0-9a-f]{2})*$/i.test(x.data))) {
            throw new Error('Every call requires a target and valid calldata.');
        }
        const read = async (to: TEth.Address, method: string, args: unknown[], type: string) => {
            const data = encode(method, args);
            const bytes = await provider.request({ method: 'eth_call', params: [{ to, data }, 'latest'] });
            if (!bytes || bytes === '0x') {
                throw new Error('No response from ' + method.split('(')[0] + '. Check the sender type and network.');
            }
            return $abiUtils.decode([type], bytes).args[0];
        };
        let minimum: number;
        if (prior?.status === 'submitted' && prior.transactionHash) {
            return { state: { ...prior }, mined: prior.transactionHash, label: 'Check transaction receipt' };
        }
        const state: IIntentSubmission = { ...prior, account, action: 'safe-propose', status: 'proposed' };
        let safe = account;
        if (account.type === 'timelock') {
            const to = account.address;
            const execute = !!prior?.scheduleTransactionHash || prior?.action === 'timelock-execute';
            const batch = calls.length > 1;
            const args: any[] = batch
                ? [calls.map(x => x.to), calls.map(x => x.value), calls.map(x => x.data)]
                : [calls[0].to, calls[0].value, calls[0].data];
            const types = batch ? 'address[],uint256[],bytes[],bytes32,bytes32' : 'address,uint256,bytes,bytes32,bytes32';
            state.salt = prior?.salt ?? salt ?? $contract.keccak256(crypto.randomUUID());
            state.predecessor = prior?.predecessor ?? predecessor ?? empty;
            args.push(state.predecessor, state.salt);
            state.operationId = $contract.keccak256($abiUtils.encode(types.split(','), args));
            if (prior?.operationId && state.operationId.toLowerCase() !== prior.operationId.toLowerCase()) {
                throw new Error('The saved operation does not match these calls.');
            }
            minimum = Number(await read(to, 'getMinDelay()', [], 'uint256'));
            state.delay = prior?.delay ?? delay ?? minimum;
            const role = $contract.keccak256(execute ? 'EXECUTOR_ROLE' : 'PROPOSER_ROLE');
            const actor = execute ? wallet : account.operator?.address ?? wallet;
            if (!await read(to, 'hasRole(bytes32,address)', [role, actor], 'bool')
                && !(execute && await read(to, 'hasRole(bytes32,address)', [role, zero], 'bool'))) {
                throw new Error(execute ? 'Wallet lacks the executor role.' : 'The selected proposer lacks the proposer role.');
            }
            const suffix = batch ? 'Batch' : '';
            if (execute) {
                if (!await read(to, 'isOperationReady(bytes32)', [state.operationId], 'bool')) {
                    return { state, waiting: true, label: 'Waiting for timelock', minimum };
                }
                delete state.transactionHash;
                state.action = 'timelock-execute';
                state.status = 'submitted';
                return { state, label: 'Execute transactions', tx: { to, value: '0', data: encode('execute' + suffix + '(' + types + ')', args) } };
            }
            if (!Number.isSafeInteger(state.delay) || state.delay < minimum) {
                throw new Error('Execution delay must be at least ' + minimum + ' seconds.');
            }
            const data = encode('schedule' + suffix + '(' + types + ',uint256)', [...args, state.delay]);
            const tx = { to, value: '0', data };
            if (account.operator?.type !== 'safe') {
                state.action = 'timelock-schedule';
                state.status = 'submitted';
                return { state, tx, label: 'Schedule transactions', minimum };
            }
            calls = [tx];
            safe = account.operator;
        }
        const address = safe.address;
        if (!await read(address, 'isOwner(address)', [wallet], 'bool')) {
            throw new Error('Connected wallet is not an owner of this Safe.');
        }
        const relay = <T>(request: object) => new HttpClient().post<T>({
            url: '/safe/wallet', body: { chain, safe: address, request }
        });
        const existing = prior?.safeTxHash
            ? await relay<SafeServiceTypes.SafeMultisigTransactionResponse>({ action: 'status', hash: prior.safeTxHash })
            : null;
        const info = existing ? null : await relay<{ nonce: number, pending?: number }>({ action: 'info' });
        const nonce = existing?.nonce ?? Number(info.nonce) + Number(info.pending ?? 0);
        const call = calls.length === 1 ? calls[0] : multiSend(chain, calls);
        const data = {
            ...call, operation: calls.length > 1 ? 1 : 0, safeTxGas: 0, baseGas: 0, gasPrice: 0,
            gasToken: zero, refundReceiver: zero, nonce
        };
        const types = 'address,uint256,bytes,uint8,uint256,uint256,uint256,address,address';
        const hash = await read(address, 'getTransactionHash(' + types + ',uint256)', Object.values(data), 'bytes32');
        if (prior?.safeTxHash && prior.safeTxHash.toLowerCase() !== hash.toLowerCase()) {
            throw new Error('Safe proposal differs from the reviewed calls.');
        }
        state.safeTxHash = hash;
        state.threshold = Number(await read(address, 'getThreshold()', [], 'uint256'));
        const signed = existing?.confirmations ?? [];
        state.confirmations = signed.length;
        if (existing?.isExecuted) {
            if (!existing.isSuccessful) {
                throw new Error('Safe execution failed.');
            }
            state.action = 'safe-execute';
            return { state, mined: existing.transactionHash as TEth.Hex, label: 'Sync execution receipt' };
        }
        if (signed.length >= state.threshold) {
            const signatures = signed.filter(x => /^0x[0-9a-f]{130}$/i.test(x.signature))
                .sort((a, b) => a.owner.toLowerCase().localeCompare(b.owner.toLowerCase())).slice(0, state.threshold);
            if (signatures.length !== state.threshold) {
                throw new Error('Execute this proposal in Safe to use contract signatures.');
            }
            state.action = 'safe-execute';
            state.status = 'submitted';
            const args = Object.values(data).slice(0, -1);
            const bytes = '0x' + signatures.map(x => x.signature.slice(2)).join('');
            return { state, nonce, label: 'Execute Safe transaction', tx: {
                to: address, value: '0', data: encode('execTransaction(' + types + ',bytes)', [...args, bytes])
            } };
        }
        if (signed.some(x => x.owner.toLowerCase() === wallet.toLowerCase())) {
            return { state, nonce, label: 'Awaiting confirmations', waiting: true };
        }
        if (existing) {
            state.action = 'safe-confirm';
            state.status = 'confirmed';
        }
        const sign = async () => {
            const typed = {
                domain: { chainId, verifyingContract: address },
                primaryType: 'SafeTx',
                types: {
                    EIP712Domain: [{ name: 'chainId', type: 'uint256' }, { name: 'verifyingContract', type: 'address' }],
                    SafeTx: Object.keys(data).map((name, i) => ({ name, type: (types + ',uint256').split(',')[i] }))
                },
                message: data
            };
            const signature = await provider.request({ method: 'eth_signTypedData_v4', params: [wallet, JSON.stringify(typed)] });
            await relay({ action: existing ? 'confirm' : 'propose', owner: wallet, hash, signature, data });
            state.confirmations++;
        };
        return { label: existing ? 'Sign confirmation' : 'Propose to Safe', state, sign, minimum, nonce };
    }

    function multiSend(chain: string, calls: Call[]): Call {
        const to = config.safe?.contracts?.[chain]?.MultiSendCallOnly;
        if (!to) {
            throw new Error('MultiSendCallOnly is not configured for this network.');
        }
        const bytes = $hex.concat(calls.map(call => $abiUtils.encodePacked(
            ['uint8', 0], ['address', call.to], ['uint256', call.value],
            ['uint256', $hex.getBytesLength(call.data)], ['bytes', call.data]
        )));
        return { to, value: '0', data: encode('multiSend(bytes)', [bytes]) };
    }
}

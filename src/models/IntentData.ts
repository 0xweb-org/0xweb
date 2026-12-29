import type { IGroupIntent, IIntentResult, IIntentSubmission, TIntent, TIntentAccount } from '@dequanto/txs/agents/IntentsAgent';
import { FunctionFragment, EventFragment } from '@dequanto/abi/fragments';
import { $require } from '@dequanto/utils/$require';
import { WriterData } from './WriterData';
import { $abiUtils } from '@dequanto/utils/$abiUtils';
import type { IIntentCall } from './IIntentCall';

export type IntentSubmission = IIntentResult & { directSender?: string };

export interface ArgumentEdit {
    callKey: string;
    originalData: string;
    values: string[];
}

export namespace IntentData {
    export function updateArguments(root: TIntent, edit: ArgumentEdit): TIntent {
        const call = root?.type === 'group' ? root.intents.find(item => item.key === edit?.callKey) : root;
        if (!call || call.key !== edit?.callKey || root.submission || call.submission
            || (root.type !== 'group' && root.parentIntent) || !call.tx.to) {
            throw new Error('Select a pending contract call.');
        }
        const original = call.tx.data ?? call.tx.input;
        if (!original || original !== edit.originalData) {
            throw new Error('Calldata changed. Refresh before editing.');
        }
        const fragment = call.abis?.map(abi => FunctionFragment.from(abi))
            .find(abi => abi.selector.toLowerCase() === original.slice(0, 10).toLowerCase());
        if (!fragment?.inputs.length || !Array.isArray(edit.values) || edit.values.length !== fragment.inputs.length
            || edit.values.some(value => typeof value !== 'string')) {
            throw new Error('Expected arguments matching the stored function ABI.');
        }
        const abi = $abiUtils.parseAbi(fragment.format('full'));
        const inputs = WriterData.inputs(abi);
        inputs.forEach((input, i) => input.value = edit.values[i]);
        const data = WriterData.encode(abi, inputs);
        const tx = { ...call.tx, data };
        if (tx.input != null) {
            tx.input = data;
        }
        if (data !== original) {
            delete tx.gas;
            if ('gasLimit' in tx) {
                delete tx.gasLimit;
            }
        }
        if (root.type === 'group') {
            return { ...root, intents: root.intents.map(item => item === call ? { ...item, tx } : item) };
        }
        return { ...root, tx };
    }

    export function append(pending: TIntent[], key: string, call: IIntentCall, nextKey: () => string, allowDraft = false): IGroupIntent {
        if (!call || !Number.isSafeInteger(call.chainId) || typeof call.to !== 'string' || typeof call.data !== 'string'
            || !/^0x[\da-f]{40}$/i.test(call.to)
            || !/^0x[\da-f]{8}(?:[\da-f]{2})*$/i.test(call.data)
            || typeof call.value !== 'string' || !/^\d{1,78}$/.test(call.value) || BigInt(call.value) >= 2n ** 256n
            || typeof call.abi !== 'string') {
            throw new Error('Invalid contract call');
        }
        const abi = FunctionFragment.from(call.abi);
        if (abi.selector.toLowerCase() !== call.data.slice(0, 10).toLowerCase()) {
            throw new Error('The function signature does not match the calldata');
        }

        const root = pending.find(item => item.key === key);
        if (!root || root.submission || (root.type === 'tx' && root.parentIntent != null)) {
            throw new Error('Select a pending top-level intent');
        }
        const items = root.type === 'group' ? root.intents : [root];
        const from = root.account?.address ?? items[0]?.tx.from;
        if ((!from && !allowDraft) || (from && !/^0x[\da-f]{40}$/i.test(from)) || !items.length || items.some(item =>
            item.submission || item.tx.chainId == null || BigInt(item.tx.chainId) !== BigInt(call.chainId)
            || item.tx.from?.toLowerCase() !== from?.toLowerCase())) {
            throw new Error('All calls must use the same network and sender');
        }
        const account = root.account ?? (from ? { type: 'eoa' as const, address: from as TIntentAccount['address'] } : undefined);
        const group: IGroupIntent = {
            key, type: 'group', account,
            intents: root.type === 'group' ? [...root.intents] : [
                { ...root, account, key: nextKey(), parentIntent: key }
            ]
        };
        group.intents.push({
            type: 'tx', key: nextKey(), parentIntent: key, account,
            tx: { from: account?.address, chainId: call.chainId, to: call.to, data: call.data, value: call.value },
            abis: [abi.format('full')]
        });
        return group;
    }

    export function reorder(pending: TIntent[], key: string, keys: string[]) {
        const group = pending.find(item => item.key === key);
        if (group?.type !== 'group' || group.submission || !keys.length || new Set(keys).size !== keys.length) {
            throw new Error('Expected distinct transactions from a pending group');
        }
        const intents = keys.map(id => $require.notNull(group.intents.find(item => item.key === id), 'Unknown transaction'));
        const detached = group.intents.filter(item => !keys.includes(item.key));
        const updated = { ...group, intents };
        // Detached requests retain the original keys so waiting writers remain reachable.
        const entries = [
            ...pending.filter(item => item.key !== key), updated,
            ...detached.map(item => ({ ...item, parentIntent: null }))
        ];
        return { entries, updated };
    }

    export function submit(intent: TIntent, { key, submission, transactionHash, receipt, directSender }: IntentSubmission, prior?: IIntentResult): IIntentResult {
        if (!intent) {
            // A direct transaction leaves the queue on broadcast. Its receipt follows later.
            if (!prior || (prior.transactionHash ?? prior.receipt?.transactionHash) !== (transactionHash ?? receipt?.transactionHash)) {
                throw new Error(`Intent not found: ${key}`);
            }
            if (submission && !prior.receipt) {
                throw new Error('Cannot change a broadcast transaction');
            }
            if (prior.receipt) {
                return;
            }
        }
        if (receipt && transactionHash && receipt.transactionHash !== transactionHash) {
            throw new Error('Receipt transaction hash mismatch');
        }
        if (directSender != null && (submission || typeof directSender !== 'string'
            || !/^0x[0-9a-f]{40}$/i.test(directSender)
            || (receipt && receipt.from?.toLowerCase() !== directSender.toLowerCase()))) {
            throw new Error('Invalid direct sender or mismatched receipt sender');
        }
        const result: IIntentResult = { key };
        if (submission) {
            const state = snapshot(submission, intent.submission);
            if (state.status !== 'executed') {
                if (receipt || transactionHash) {
                    throw new Error('Intermediate hashes belong inside submission');
                }
                return { key, submission: state };
            }
            if (!receipt || Number(receipt.status) !== 1 || !receipt.transactionHash
                || receipt.transactionHash === state.safeTxHash || receipt.transactionHash === state.scheduleTransactionHash
                || (state.transactionHash && state.transactionHash !== receipt.transactionHash)) {
                throw new Error('Expected a successful execution receipt');
            }
            const safe = state.action === 'safe-execute';
            const event = safe ? 'ExecutionSuccess(bytes32,uint256)' : 'CallExecuted(bytes32,uint256,address,uint256,bytes)';
            const topic = EventFragment.from(event).topicHash;
            const id = safe ? state.safeTxHash : state.operationId;
            const matched = receipt.logs?.some(log => !log.removed
                && log.address.toLowerCase() === state.account.address.toLowerCase()
                && log.topics[0] === topic
                // Older Safe versions emit the transaction hash as an unindexed field.
                && (log.topics[1] ?? (safe ? log.data.slice(0, 66) : null))?.toLowerCase() === id.toLowerCase());
            if (!matched) {
                throw new Error(`Missing execution event for ${id}`);
            }
            transactionHash = receipt.transactionHash;
            result.submission = state;
        } else if (intent && (intent.type === 'group' || intent.submission || (!directSender && intent.account && intent.account.type !== 'eoa'))) {
            throw new Error('An execution submission is required');
        }
        if (transactionHash) {
            result.transactionHash = transactionHash;
        }
        if (receipt) {
            result.receipt = receipt;
        }
        if (!transactionHash && !receipt) {
            throw new Error('A transaction hash or receipt is required.');
        }
        return result;
    }

    const statuses: Record<IIntentSubmission['action'], string[]> = {
        'safe-propose': ['proposed'],
        'safe-confirm': ['confirmed', 'ready'],
        'safe-execute': ['submitted', 'executed', 'failed', 'scheduled'],
        'timelock-schedule': ['submitted', 'scheduled', 'ready', 'failed'],
        'timelock-execute': ['submitted', 'executed', 'failed']
    };

    function snapshot(input: IIntentSubmission, prior?: IIntentSubmission): IIntentSubmission {
        const { action, status } = input;
        if (!Object.hasOwn(statuses, action) || !statuses[action].includes(status)) {
            throw new Error('Invalid intent submission action or status');
        }
        const account = publicAccount(input.account);
        if (prior && JSON.stringify(account) !== JSON.stringify(prior.account)) {
            throw new Error('Cannot change sender after submission');
        }
        const state: IIntentSubmission = { ...prior, action, status, account };
        if (prior?.action !== action || prior?.status === 'failed') {
            delete state.transactionHash;
        }
        for (const field of ['safeTxHash', 'operationId', 'salt', 'predecessor', 'scheduleTransactionHash', 'transactionHash'] as const) {
            const value = input[field];
            if (value != null) {
                if (typeof value !== 'string' || !/^0x[0-9a-f]{64}$/i.test(value)) {
                    throw new Error(`Invalid ${field}`);
                }
                if (prior?.[field] && prior[field] !== value && field !== 'transactionHash') {
                    throw new Error(`Cannot change ${field} after submission`);
                }
                state[field] = value;
            }
        }
        for (const field of ['threshold', 'confirmations', 'readyAt', 'delay'] as const) {
            if (input[field] != null) {
                if (!Number.isSafeInteger(input[field]) || input[field] < 0) {
                    throw new Error(`Invalid ${field}`);
                }
                state[field] = input[field];
            }
        }
        if (action.startsWith('safe-') && (!state.safeTxHash || (account.type !== 'safe' && account.operator?.type !== 'safe'))) {
            throw new Error('A Safe account and safeTxHash are required');
        }
        if ((action.startsWith('timelock-') || status === 'scheduled') && (account.type !== 'timelock' || !state.operationId)) {
            throw new Error('A timelock account and operationId are required');
        }
        if (status === 'executed' && account.type === 'timelock' && action !== 'timelock-execute') {
            throw new Error('Scheduling does not execute the timelock');
        }
        if (status === 'scheduled' && state.transactionHash) {
            state.scheduleTransactionHash = state.transactionHash;
            delete state.transactionHash;
        }
        return state;
    }

    function publicAccount(account: TIntentAccount, depth = 0): TIntentAccount {
        if (depth > 2 || !account || !['timelock', 'safe', 'eoa'].includes(account.type)
            || typeof account.address !== 'string' || !/^0x[0-9a-f]{40}$/i.test(account.address)) {
            throw new Error('Invalid submission account');
        }
        const result: TIntentAccount = { type: account.type, address: account.address };
        if (account.operator) {
            if (account.type === 'eoa' || account.operator.type === 'timelock' || (account.type === 'safe' && account.operator.type !== 'eoa')) {
                throw new Error('Invalid account operator');
            }
            result.operator = publicAccount(account.operator, depth + 1);
        }
        return result;
    }
}

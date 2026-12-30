import type { TEth } from '@dequanto/models/TEth';
import type { IGroupIntent, ITxIntent, IIntentResult, IIntentSubmission, TIntent, TIntentAccount } from '@dequanto/txs/agents/IntentsAgent';
import { FunctionFragment, EventFragment } from '@dequanto/abi/fragments';
import { $require } from '@dequanto/utils/$require';
import { WriterData } from './WriterData';
import { $abiUtils } from '@dequanto/utils/$abiUtils';
import type { BrowserAccount } from './BrowserAccount';
import type { IIntentCall } from './IIntentCall';

export type IntentSettings = { sender?: BrowserAccount, delay: string, salt: string, predecessor: string };
type SenderLock = { senderLocked?: boolean };
export type IntentChild = SenderLock & IGroupIntent['intents'][number] & { transactionHash?: TEth.Hex };
export type StoredGroup = SenderLock & Omit<IGroupIntent, 'intents'> & {
    intents: IntentChild[];
    directSender?: TEth.Address;
    originalChildKey?: string;
};
export type StoredIntent = SenderLock & (ITxIntent | StoredGroup) & { draft?: IntentSettings };
type ChildResult = IIntentResult & { parentIntent?: string, directSender?: string };

export type IntentSubmission = IIntentResult & { directSender?: string, childKey?: string };

export interface ArgumentEdit {
    callKey: string;
    originalData: string;
    values: string[];
}

export namespace IntentData {
    export function senderLocked(intent: StoredIntent): boolean {
        return !!intent?.senderLocked || (intent?.type === 'group' && intent.intents.some(item => item.senderLocked));
    }

    export function checkSender(intent: StoredIntent, sender: { type: string, address: string }) {
        if (senderLocked(intent) && (!intent.account || sender?.type !== intent.account.type
            || sender.address?.toLowerCase() !== intent.account.address.toLowerCase())) {
            throw new Error('The sender is locked because this template uses the selected account. Create a new batch to change it.');
        }
    }

    export function started(intent: StoredIntent) {
        return intent?.type === 'group' && intent.intents.some(x => !!x.transactionHash);
    }

    export function submitChild(root: StoredIntent, update: IntentSubmission, results: ChildResult[]) {
        const { key, childKey, directSender, receipt } = update;
        const hash = update.transactionHash ?? receipt?.transactionHash;
        const prior = results.find(item => item.key === childKey);
        if (!childKey || !hash || !/^0x[0-9a-f]{64}$/i.test(hash) || !directSender || update.submission
            || (prior && (prior.parentIntent !== key || prior.transactionHash !== hash
                || prior.directSender?.toLowerCase() !== directSender.toLowerCase()))) {
            throw new Error('Invalid child transaction or conflicting hash.');
        }
        const group = root?.type === 'group' ? root : null;
        checkSender(root, { type: 'eoa', address: directSender });
        const child = group?.intents.find(item => item.key === childKey);
        if (root && (!child || group.submission || child.submission
            || (group.directSender && group.directSender.toLowerCase() !== directSender.toLowerCase())
            || (child.transactionHash && child.transactionHash !== hash)
            || (!child.transactionHash && group.intents.find(item => !item.transactionHash) !== child)
            || group.intents.some(item => item.key !== childKey && item.transactionHash === hash))) {
            throw new Error('Submit the next pending transaction with the same sender.');
        }
        if (!root && !prior) {
            throw new Error('Group not found.');
        }
        const submitted = submit(child, { ...update, key: childKey, transactionHash: hash }, prior);
        const result: ChildResult = { ...prior, ...submitted, key: childKey, parentIntent: key, directSender };
        const records = [result];
        // A promoted single keeps its original writer waiting on the group key.
        if (group?.originalChildKey === childKey || results.some(x => x.key === key && x.transactionHash === hash)) {
            records.push({ ...result, key });
        }
        const updated = group && {
            ...group, directSender: directSender as TEth.Address,
            intents: group.intents.map(item => item === child ? { ...child, transactionHash: hash } : item)
        };
        return { records, updated, done: !updated?.intents.some(item => !item.transactionHash) };
    }

    // Sender and timelock settings are editable. Calls and submission state have separate validated commands.
    export function save(current: StoredIntent, intent: StoredIntent, previous?: IntentSettings): StoredIntent {
        if (!current || current.submission || started(current) || snapshotJson(current) !== snapshotJson({ ...intent, draft: previous })) {
            throw new Error('Intent changed. Refresh before editing.');
        }
        const { draft } = intent;
        if (draft == null) {
            const updated = { ...current };
            delete updated.draft;
            return updated;
        }
        const { sender, delay, salt, predecessor } = draft;
        if (![salt, predecessor].every(x => typeof x === 'string') || !['number', 'string'].includes(typeof delay)
            || (sender && (!/^0x[0-9a-f]{40}$/i.test(sender.address) || typeof sender.name !== 'string'
                || typeof sender.type !== 'string' || (sender.platform != null && typeof sender.platform !== 'string')
                || (sender.operatorId != null && typeof sender.operatorId !== 'string')))) {
            throw new Error('Invalid sender or timelock settings.');
        }
        if (sender) {
            checkSender(current, sender);
        }
        const account = sender && {
            name: sender.name, type: sender.type, address: sender.address,
            platform: sender.platform, operatorId: sender.operatorId
        };
        return { ...current, draft: { sender: account, delay, salt, predecessor } };
    }

    // JSON object ordering may differ between the browser, HTTP transport and the store.
    function snapshotJson(value: StoredIntent) {
        return JSON.stringify(value, (_, v) => {
            if (v && typeof v === 'object' && !Array.isArray(v)) {
                return Object.fromEntries(Object.keys(v).sort().map(key => [key, v[key]]));
            }
            return typeof v === 'bigint' ? String(v) : v;
        });
    }

    export function updateArguments(root: TIntent, edit: ArgumentEdit): TIntent {
        const call = root?.type === 'group' ? root.intents.find(item => item.key === edit?.callKey) : root;
        if (!call || started(root) || call.key !== edit?.callKey || root.submission || call.submission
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

    function child(call: IIntentCall, key: string, parentIntent: string, account?: TIntentAccount): IntentChild {
        if (!call || !Number.isSafeInteger(call.chainId) || typeof call.to !== 'string'
            || !/^0x[\da-f]{40}$/i.test(call.to)
            || typeof call.value !== 'string' || !/^\d{1,78}$/.test(call.value) || BigInt(call.value) >= 2n ** 256n
            || typeof call.abi !== 'string') {
            throw new Error('Invalid contract call');
        }
        const abi = FunctionFragment.from(call.abi);
        if (typeof call.data !== 'string' || !/^0x[\da-f]{8}(?:[\da-f]{2})*$/i.test(call.data)
            || abi.selector.toLowerCase() !== call.data.slice(0, 10).toLowerCase()) {
            throw new Error('The function signature does not match the calldata');
        }
        return {
            type: 'tx', key, parentIntent, account,
            ...(call.sender ? { senderLocked: true } : {}),
            tx: { from: account?.address, chainId: call.chainId, to: call.to, data: call.data, value: call.value },
            abis: [abi.format('full')]
        };
    }

    function batchSender(calls: IIntentCall[]): TIntentAccount {
        const first = calls[0];
        if (!first || calls.some(call => !call || call.chainId !== first.chainId
            || call.sender?.address?.toLowerCase() !== first.sender?.address?.toLowerCase() || call.sender?.type !== first.sender?.type)) {
            throw new Error('Expected calls with the same sender and network.');
        }
        if (first.sender) {
            const { type, address } = first.sender;
            return publicAccount({ type, address });
        }
    }

    export function createGroup(calls: IIntentCall[], nextKey: () => string): StoredGroup {
        const account = batchSender(calls);
        const key = nextKey();
        return {
            key, type: 'group', account, senderLocked: !!account,
            intents: calls.map(call => child(call, nextKey(), key, account))
        };
    }

    export function append(pending: StoredIntent[], key: string, input: IIntentCall | IIntentCall[], nextKey: () => string, allowDraft = false): StoredGroup {
        const calls = Array.isArray(input) ? input : [input];
        const sender = batchSender(calls);
        const chainId = calls[0].chainId;
        const root = pending.find(item => item.key === key);
        if (!root || started(root) || root.submission || (root.type === 'tx' && root.parentIntent != null)) {
            throw new Error('Select a pending top-level intent');
        }
        const items = root.type === 'group' ? root.intents : [root];
        const from = root.account?.address ?? items[0]?.tx.from;
        if ((!from && !allowDraft) || (from && !/^0x[\da-f]{40}$/i.test(from)) || !items.length || items.some(item =>
            item.submission || item.tx.chainId == null || BigInt(item.tx.chainId) !== BigInt(chainId)
            || item.tx.from?.toLowerCase() !== from?.toLowerCase())) {
            throw new Error('All calls must use the same network and sender');
        }
        const account = root.account ?? (from ? { type: 'eoa' as const, address: from as TIntentAccount['address'] } : undefined);
        if (sender && [account, root.draft?.sender].some(item => item
            && (item.address.toLowerCase() !== sender.address.toLowerCase() || item.type !== sender.type))) {
            throw new Error('Choose a batch with the same sender as the template.');
        }
        const { draft, ...original } = root;
        const group: StoredGroup & { draft?: IntentSettings } = {
            key, type: 'group', account, draft,
            intents: original.type === 'group' ? [...original.intents] : [
                { ...original, account, key: nextKey(), parentIntent: key }
            ]
        };
        group.originalChildKey = root.type === 'group' ? root.originalChildKey : group.intents[0].key;
        if (!account && sender) {
            group.account = sender;
            group.intents = group.intents.map(item => ({ ...item, account: sender, tx: { ...item.tx, from: sender.address } }));
        }
        group.intents.push(...calls.map(call => child(call, nextKey(), key, group.account)));
        if (sender || senderLocked(root)) {
            group.senderLocked = true;
        }
        return group;
    }

    export function reorder(pending: StoredIntent[], key: string, keys: string[]) {
        const group = pending.find(item => item.key === key);
        if (group?.type !== 'group' || started(group) || group.submission || !keys.length || new Set(keys).size !== keys.length) {
            throw new Error('Expected distinct transactions from a pending group');
        }
        const intents = keys.map(id => $require.notNull(group.intents.find(item => item.key === id), 'Unknown transaction'));
        const detached = group.intents.filter(item => !keys.includes(item.key));
        const updated = { ...group, intents };
        if (group.intents.some(item => item.senderLocked)) {
            updated.senderLocked = intents.some(item => item.senderLocked);
        }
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
        if (senderLocked(intent)) {
            checkSender(intent, submission?.account ?? { type: 'eoa', address: directSender ?? receipt?.from });
        }
        if (receipt && transactionHash && receipt.transactionHash !== transactionHash) {
            throw new Error('Receipt transaction hash mismatch');
        }
        if (directSender != null && (submission || typeof directSender !== 'string'
            || !/^0x[0-9a-f]{40}$/i.test(directSender)
            || (receipt && receipt.from?.toLowerCase() !== directSender.toLowerCase()))) {
            throw new Error('Invalid direct sender or mismatched receipt sender');
        }
        if (started(intent)) {
            throw new Error('Complete the remaining transactions individually.');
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

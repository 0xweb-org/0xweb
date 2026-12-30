import { WriterData, WriterInput } from '../../../models/WriterData';
import type { TAbiItem } from '@dequanto/types/TAbi';
import type { ITxIntent, TIntentAccount } from '@dequanto/txs/agents/IntentsAgent';
import { FunctionFragment } from '@dequanto/abi/fragments';
import { $abiUtils } from '@dequanto/utils/$abiUtils';

export namespace IntentReview {
    export function decode(item: ITxIntent & { transactionHash?: string }, index: number) {
        const { tx } = item;
        const data = String(tx.data ?? tx.input ?? '0x');
        const args: { name: string, type: string, value: string, preview: string, input: WriterInput }[] = [];
        let abi: TAbiItem;
        const target = tx.to ? shorten(tx.to) : 'Contract creation';
        let name = !tx.to ? 'Deploy' : data === '0x' ? 'Transfer' : data.slice(0, 10);
        let signature = '';
        let error = '';
        try {
            const fragment = (item.abis ?? []).map(abi => FunctionFragment.from(abi))
                .find(abi => abi.selector.toLowerCase() === data.slice(0, 10).toLowerCase());
            if (fragment) {
                name = fragment.name;
                signature = fragment.format('full');
                const decoded = $abiUtils.decode([...fragment.inputs], '0x' + data.slice(10));
                abi = $abiUtils.parseAbi(signature);
                const inputs = WriterData.inputs(abi);
                fragment.inputs.forEach((input, i) => {
                    const raw = decoded.args[i];
                    const value = typeof raw === 'object'
                        ? JSON.stringify(raw, (_key, v) => typeof v === 'bigint' ? String(v) : v)
                        : String(raw);
                    args.push({ name: input.name || 'arg' + i, type: input.format('sighash'), value, preview: shorten(value), input: inputs[i] });
                });
            } else if (data !== '0x') {
                error = 'No matching ABI available. Review the raw calldata below.';
            }
        } catch {
            error = 'Unable to decode the call. Review the raw calldata below.';
        }
        return {
            key: item.key, transactionHash: item.transactionHash, index, number: index + 1, target, name, abi, args, data, signature, error,
            tx: { ...tx, data }, value: BigInt(tx.value ?? 0).toString(), open: index === 0
        };
    }

    export function accounts(account: TIntentAccount) {
        const result: TIntentAccount[] = [];
        for (let node = account; node; node = node.operator) {
            result.push({ type: node.type, address: node.address });
        }
        return result;
    }

    function shorten(value: string) {
        return value.length > 18 ? value.slice(0, 6) + '…' + value.slice(-4) : value;
    }
}

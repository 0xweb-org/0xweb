import alot from 'alot';
import { AbiClient } from '../../clients/AbiClient';
import { $is } from '@dequanto/utils/$is';
import { $promise } from '@dequanto/utils/$promise';
import { $abi } from '@dequanto/abi/$abi';
import { TEth } from '@dequanto/models/TEth';


export interface ReceiptArgument {
    name: string;
    value: unknown;
    abi: TEth.Abi.Input
}

export interface ReceiptEntry {
    kind: 'calldata' | 'log'
    address: string
    signature: string


    // For log
    log?: TEth.Log

    // For calldata
    calldata?: TEth.Hex

    // Present when decoded
    args: ReceiptArgument[] | null
    abi: TEth.Abi.Item | null
    error?: string
}

export namespace TxReceiptData {
    export function receiptJson(value: unknown): string {
        return JSON.stringify(value, (_key, value) => typeof value === 'bigint' ? value.toString() : value, 2);
    }

    /** Fetch all requested selectors once and decode with the combined ABI collection. */
    export async function decodeReceipt(tx: TEth.Tx, receipt: TEth.TxReceipt, client = new AbiClient(), signal?: AbortSignal) {
        const data = tx.data ?? tx.input ?? '0x';
        const selectors = alot([
            {
                address: tx.to!,
                selector: $abi.getSelectorFromData(data)
            },
            ...(receipt.logs?.map(log => {
                return {
                    address: log.address,
                    selector: log.topics?.[0]
                };
            }) ?? [])
        ])
        .filter(x => $is.Address(x.address) && $is.Hex(x.selector) && (x.selector.length === 10 || x.selector.length === 66))
        .forEach(x => x.address = x.address.toLowerCase() as any)
        .groupBy(x => x.address)
        .map(group => {
            return {
                address: group.key,
                selectors: alot(group.values.map(x => x.selector)).distinct().toArray()
            }
        })
        .toArray();

        const q = selectors.map(entry => {
            return `${entry.address}:${entry.selectors.join(',')}`
        }).join(';');


        const { error, result: abisDict } = q ? await $promise.caught(client.get(q, tx.chainId, { signal })) : { error: null, result: {} };
        // Older API builds group variants by selector; accept both response shapes.
        const abis = alot.fromObject(abisDict ?? {}).mapMany(x => x.value).toArray().flat();

        const calldata = await Decoder.decodeCalldata(tx, abis);
        const logs = await Decoder.decodeLogs(tx, receipt, abis)
        return { calldata, logs, error: error ? error.message || String(error) : '' };
    }
}

namespace Decoder {
    export async function decodeCalldata(tx: TEth.Tx, abis: TEth.Abi.Item[]): Promise<ReceiptEntry> {
        const data = tx.data ?? tx.input ?? '0x';
        const entry: ReceiptEntry = {
            kind: 'calldata', address: tx.to ?? '', calldata: data,
            signature: $abi.getSelectorFromData(data), args: null, abi: null
        };
        try {
            const functions = abis.filter(abi => abi.type === 'function');
            const abi = $abi.findAbiByData(data, functions);
            if (abi == null) {
                return entry;
            }
            const decoded = $abi.decodeCall(data.toLowerCase(), [abi]);
            entry.args = decoded.args.map((arg, i) => argument(abi.inputs[i], arg.value, i));
            entry.abi = abi;
        } catch (error) {
            entry.error = error.message || String(error);
        }
        return entry;
    }

    export async function decodeLogs(tx: TEth.Tx, receipt: TEth.TxReceipt, abis: TEth.Abi.Item[]): Promise<ReceiptEntry[]> {
        return (receipt.logs ?? []).map(log => decodeLog(log, abis));
    }

    function decodeLog(log: TEth.Log, abis: TEth.Abi.Item[]): ReceiptEntry {
        const entry: ReceiptEntry = {
            kind: 'log', address: log.address, log,
            signature: log.topics?.[0], args: null, abi: null
        };
        try {
            const abi = $abi.findAbiForLog(log, abis);
            if (abi == null) {
                return entry;
            }
            const decoded = $abi.decodeLog(log, abi);
            // Positional arguments preserve unnamed and duplicate-named inputs.
            entry.args = (abi.inputs ?? []).map((input, i) => argument(
                { ...input, indexed: decoded.arguments[i].indexed ?? input.indexed }, decoded.arguments[i].value, i
            ));
            entry.abi = abi;
        } catch (error) {
            entry.error = error.message || String(error);
        }
        return entry;
    }

    function argument(abi: TEth.Abi.Input, value: unknown, index: number): ReceiptArgument {
        return {
            name: abi.name || '#' + index,
            value,
            abi
        };
    }
}

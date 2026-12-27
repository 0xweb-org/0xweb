import type { ITxLogItem } from '@dequanto/txs/receipt/ITxLogItem';
import type { TAbiItem } from '@dequanto/types/TAbi';
import type { EventsChunk } from './ContractEventsService';
import { promises as fs } from 'fs';
import { dirname, extname } from 'path';
import { randomBytes } from 'crypto';

export namespace ContractEventExport {
    export async function write(stream: AsyncIterable<EventsChunk>, abis: TAbiItem[], options: { output?: string; format?: string }) {
        const output = options.output ?? 'std';
        const format = options.format ?? (extname(output).slice(1).toLowerCase() || 'json');
        if (format !== 'csv' && format !== 'json') {
            throw new Error('Expected csv or json output');
        }
        const chunks = serialize(stream, abis, format);
        if (output === 'std') {
            let text = '';
            for await (const chunk of chunks) {
                text += chunk;
            }
            return format === 'json' ? JSON.parse(text) : text;
        }

        // Publish only complete exports, even if an RPC fails partway through.
        await fs.mkdir(dirname(output), { recursive: true });
        const temp = output + '.' + randomBytes(8).toString('hex') + '.tmp';
        const file = await fs.open(temp, 'wx');
        try {
            try {
                for await (const chunk of chunks) {
                    await file.writeFile(chunk);
                }
            } finally {
                await file.close();
            }
            await fs.rename(temp, output);
        } catch (error) {
            await fs.unlink(temp).catch(() => {});
            throw error;
        }
    }

    async function* serialize(stream: AsyncIterable<EventsChunk>, abis: TAbiItem[], format: string) {
        const columns = [...new Set(abis.flatMap(abi => abi.inputs.map((input, i) => input.name || 'arg' + i)))];
        let first = true;
        yield format === 'csv' ? csv(['Block', 'Date', 'Tx', 'Event', ...columns]) : '[';
        for await (const chunk of stream) {
            if (chunk.type === 'completed') {
                if (format === 'json') {
                    yield ']';
                }
                return;
            }
            let text = '';
            for (const log of chunk.logs) {
                const date = new Date(log.blockTimestamp * 1_000).toISOString();
                if (format === 'csv') {
                    const values = argumentsByName(log);
                    text += csv([log.blockNumber, date, log.transactionHash, log.event, ...columns.map(key => values.get(key))]);
                } else {
                    text += (first ? '' : ',') + stringify({
                        block: { number: log.blockNumber, date },
                        transactionHash: log.transactionHash, event: log.event, params: log.params,
                        ...(log.log ? { log: log.log } : {})
                    });
                    first = false;
                }
            }
            if (text) {
                yield text;
            }
        }
        throw new Error('Event export ended before indexing finished');
    }

    function argumentsByName(log: ITxLogItem) {
        return new Map((log.arguments ?? []).map((arg, i) => [arg.name || 'arg' + i, arg.value]));
    }

    function stringify(value: unknown) {
        return JSON.stringify(value, (_, item) => typeof item === 'bigint' ? item.toString() : item);
    }

    function csv(values: unknown[]) {
        return values.map(value => {
            const text = value == null ? '' : typeof value === 'object' ? stringify(value) : String(value);
            return /[",\r\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
        }).join(',') + '\n';
    }
}

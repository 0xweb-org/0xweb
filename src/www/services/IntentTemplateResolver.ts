import type { IIntentTemplate, TemplateCall, TemplateInput, TemplatePreview, TemplateValue } from '../../models/IIntentTemplate';
import type { IIntentCall } from '../../models/IIntentCall';
import { WriterData } from '../../models/WriterData';
import { $abiUtils } from '@dequanto/utils/$abiUtils';
import { FunctionFragment } from '@dequanto/abi/fragments';
import type { TAbiItem } from '@dequanto/types/TAbi';
import type { TEth } from '@dequanto/models/TEth';

type Read = (to: TEth.Address, abi: TAbiItem, args: string[]) => Promise<unknown>;
type ReadContext = { sender?: string, reads: Map<string, Promise<unknown>> };
export type PreviewRow = { label: string, value: string, raw: string, error?: string };
export type TemplateField = { label: string, type: string, decimals?: number, value: string, ref: string };
export type PreviewCall = IIntentCall & { number: number, name: string, parameters: { name: string, value: string }[] };

export namespace IntentTemplateResolver {
    export function matches(template: IIntentTemplate, abi: TAbiItem[]) {
        const signatures = new Set(abi.filter(item => item.type === 'function')
            .map(item => FunctionFragment.from(item).format('sighash')));
        return template.requires.every(signature => signatures.has(signature))
            && !template.excludes?.some(signature => signatures.has(signature));
    }

    export async function prepare(template: IIntentTemplate, contract: string, chainId: number, read: Read) {
        let needsSender = false;
        const definitions = new Map<string, TemplateCall | TemplateInput>();
        const fields: TemplateField[] = [];
        const cache = new Map<string, Promise<unknown>>();

        function collect(node: TemplateValue) {
            if (typeof node === 'string') {
                if (node === '$msg.sender') {
                    needsSender = true;
                }
                return;
            }
            if (node.ref) {
                if (definitions.has(node.ref)) {
                    throw new Error('Duplicate template reference: ' + node.ref);
                }
                definitions.set(node.ref, node);
            }
            if ('input' in node) {
                if (!node.ref) {
                    throw new Error('Template inputs require a reference.');
                }
                fields.push({ label: node.input, type: node.type, ref: node.ref, value: node.defaultValue ?? '' });
                if (typeof node.decimals === 'object') {
                    collect(node.decimals);
                }
            } else {
                collect(node.to);
                Object.values(node.args ?? {}).forEach(collect);
            }
        }

        function resolve(node: TemplateValue, path: string[] = [], ctx?: ReadContext): Promise<string> {
            if (typeof node === 'string') {
                if (node === '$contract') {
                    return Promise.resolve(contract);
                }
                if (node === '$msg.sender') {
                    return Promise.resolve(ctx?.sender || '');
                }
                if (!node.startsWith('$')) {
                    return Promise.resolve(node);
                }
                const ref = node.slice(5);
                if (!node.startsWith('$ref.') || !definitions.has(ref) || path.includes(ref)) {
                    throw new Error('Unknown or circular template reference: ' + node);
                }
                return resolve(definitions.get(ref), [...path, ref], ctx);
            }
            if ('input' in node) {
                return Promise.resolve(fields.find(field => field.ref === node.ref).value);
            }
            return discover(node, path, ctx);
        }

        async function argumentsFor(node: TemplateCall, path: string[], ctx?: ReadContext) {
            const abi = $abiUtils.parseAbi(node.abi);
            const inputs = abi.inputs ?? [];
            const names = inputs.map((input, i) => input.name || 'arg' + i);
            if (Object.keys(node.args ?? {}).length !== names.length || names.some(name => !Object.hasOwn(node.args, name))) {
                throw new Error('Arguments do not match ' + abi.name);
            }
            const [to, ...args] = await Promise.all([node.to, ...names.map(name => node.args[name])]
                .map(value => resolve(value, path, ctx)));
            if (!/^0x[\da-f]{40}$/i.test(to) || /^0x0{40}$/i.test(to)) {
                throw new Error('Invalid target for ' + abi.name);
            }
            return { abi, to: to as TEth.Address, args, names };
        }

        function encode(abi: TAbiItem, args: string[]) {
            const inputs = WriterData.inputs(abi);
            inputs.forEach((input, i) => input.value = args[i]);
            return WriterData.encode(abi, inputs);
        }

        async function discover(node: TemplateCall, path: string[], ctx?: ReadContext) {
            const { abi, to, args } = await argumentsFor(node, path, ctx);
            if (!$abiUtils.isReadMethod(abi) || abi.outputs?.length !== 1) {
                throw new Error('Expected a single-output view or pure call.');
            }
            if (args.includes('')) {
                return '';
            }
            encode(abi, args);
            // Reuse static metadata across edits and share quotes only within this refresh.
            const reads = args.length && ctx ? ctx.reads : cache;
            const key = JSON.stringify([to, node.abi, args]);
            if (!reads.has(key)) {
                reads.set(key, read(to, abi, args).catch(error => {
                    if (reads === cache) {
                        reads.delete(key);
                    }
                    throw error;
                }));
            }
            return resultText(await reads.get(key), abi.name);
        }

        function resultText(value: unknown, name: string) {
            if (value == null || typeof value === 'object' || (typeof value === 'number' && !Number.isSafeInteger(value))) {
                throw new Error('Invalid result for ' + name);
            }
            return String(value);
        }

        async function decimalsFor(source: number | TemplateValue, ctx?: ReadContext) {
            const raw = typeof source === 'number' ? source : await resolve(source, [], ctx);
            const value = raw === '' ? NaN : Number(raw);
            if (!Number.isInteger(value) || value < 0 || value > 255) {
                throw new Error('Invalid token decimals.');
            }
            return value;
        }

        async function previewRow(node: TemplatePreview, ctx: ReadContext): Promise<PreviewRow> {
            const label = node.label;
            try {
                const raw = await resolve(node, [], ctx);
                if (!raw || node.format?.decimals == null) {
                    return { label, raw, value: raw || '—' };
                }
                const decimals = await decimalsFor(node.format.decimals, ctx);
                const digits = BigInt(raw).toString().padStart(decimals + 1, '0');
                const value = decimals === 0 ? digits
                    : (digits.slice(0, -decimals) + '.' + digits.slice(-decimals)).replace(/\.?0+$/, '');
                return { label, raw, value };
            } catch (error) {
                return { label, value: '', raw: '', error: error.message };
            }
        }

        async function preview(sender?: string) {
            const ctx: ReadContext = { sender, reads: new Map() };
            const calls = template.transactions.map(async (node, index): Promise<PreviewCall> => {
                const { abi, to, args, names } = await argumentsFor(node, [], ctx);
                if ($abiUtils.isReadMethod(abi)) {
                    throw new Error('Expected a transaction for ' + abi.name);
                }
                return {
                    data: args.includes('') ? null : encode(abi, args),
                    number: index + 1, to, chainId, value: '0', abi: node.abi, name: abi.name,
                    parameters: names.map((name, i) => ({ name, value: args[i] }))
                };
            });
            const rows = (template.preview ?? []).map(node => previewRow(node, ctx));
            const [transactions, results] = await Promise.all([Promise.all(calls), Promise.all(rows)]);
            return { calls: transactions, rows: results };
        }

        for (const tx of template.transactions) {
            collect(tx.to);
            Object.values(tx.args ?? {}).forEach(collect);
        }
        for (const node of template.preview ?? []) {
            collect(node);
            if (typeof node.format?.decimals === 'object') {
                collect(node.format.decimals);
            }
        }
        await Promise.all(fields.map(async field => {
            const { decimals } = definitions.get(field.ref) as TemplateInput;
            if (decimals != null) {
                field.decimals = await decimalsFor(decimals);
            }
        }));
        return { fields, preview, needsSender };
    }
}

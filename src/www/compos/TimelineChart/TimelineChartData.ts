import type { TAbiInput, TAbiItem } from '@dequanto/types/TAbi';

export interface TimelineField {
    name: string;
    type: string;
    numeric: boolean;
    value: (result: unknown) => string | null;
}

export namespace TimelineChartData {
    export function fields(abi: TAbiItem): TimelineField[] {
        const result: TimelineField[] = [];
        const outputs = abi.outputs ?? [];
        outputs.forEach((output, i) => {
            visit(output, output.name || (outputs.length === 1 ? abi.name : `output${i}`),
                value => outputs.length === 1 ? value : member(value, output.name, i), result);
        });
        return result;
    }

    function member(value: unknown, name: string, index: number): unknown {
        if (value == null) {
            return null;
        }
        return Array.isArray(value) ? value[index] : value[name] ?? value[index];
    }

    function visit(input: TAbiInput, name: string, get: (value: unknown) => unknown, fields: TimelineField[]) {
        if (input.type === 'tuple') {
            (input.components ?? []).forEach((child, i) => {
                visit(child, `${name}.${child.name || i}`, value => member(get(value), child.name, i), fields);
            });
            return;
        }
        const numeric = /^u?int\d*$/.test(input.type);
        if (!numeric && !/^(address|bool|string|bytes\d*)$/.test(input.type)) {
            throw new Error(`Timeline output ${name}: ${input.type} is not supported yet.`);
        }
        fields.push({
            name, type: input.type, numeric,
            value: result => {
                const value = get(result);
                if (value == null) {
                    return null;
                }
                if (numeric && (!/^-?\d+$/.test(String(value)) || !Number.isFinite(Number(value)))) {
                    return null;
                }
                return String(value);
            }
        });
    }
}

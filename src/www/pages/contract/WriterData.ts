import { $abiUtils } from '@dequanto/utils/$abiUtils';
import type { TAbiInput, TAbiItem } from '@dequanto/types/TAbi';

export interface WriterInput {
    abi: TAbiInput;
    name: string;
    value: string;
    error: string;
    hint: string;
}

export namespace WriterData {
    export function inputs(abi: TAbiItem): WriterInput[] {
        return (abi.inputs ?? []).map((input, i) => ({
            abi: input, name: input.name || `arg${i}`, value: '', error: '',
            hint: input.type.includes('[') || input.type.startsWith('tuple')
                ? 'Enter JSON. Quote large integers to preserve precision.' : input.type === 'bool' ? 'true or false' : ''
        }));
    }

    export function encode(abi: TAbiItem, inputs: WriterInput[]) {
        const values = inputs.map(input => {
            input.error = '';
            try {
                let value: unknown = input.abi.type === 'string' ? input.value : input.value.trim();
                if (!value && input.abi.type !== 'string') {
                    throw new Error(`Enter a value for ${input.name}.`);
                }
                if (input.abi.type === 'bool') {
                    if (value !== 'true' && value !== 'false') {
                        throw new Error('Enter true or false.');
                    }
                    value = value === 'true';
                } else if (input.abi.type.includes('[') || input.abi.type.startsWith('tuple')) {
                    value = JSON.parse(value as string);
                }
                $abiUtils.serializeMethodCallData({ type: 'function', name: 'validate', inputs: [input.abi] }, [value]);
                return value;
            } catch (error) {
                input.error = error.message || 'Invalid argument';
                return undefined;
            }
        });
        if (inputs.some(input => input.error)) {
            throw new Error('Correct the highlighted arguments before reviewing.');
        }
        return $abiUtils.serializeMethodCallData(abi, values);
    }
}

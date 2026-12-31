import type { ContractPageCtr } from '../ContractPageCtr';
import { $abiParser } from '@dequanto/utils/$abiParser';
import { $abiType } from '@dequanto/utils/$abiType';
import { ContractsClient, type StorageVariable } from '../../../../clients/ContractsClient';
import { FunctionFragment } from '@dequanto/abi/fragments';
import { $abiUtils } from '@dequanto/utils/$abiUtils';
import { $config } from '@dequanto/utils/$config';
import type { TAbiItem, TAbiInput } from '@dequanto/types/TAbi';
import type { BlockPickerValue } from '../../../../controls/BlockPicker/BlockPickerCtr';

interface ContractInput {
    name: string;
    type: string;
    value: string;
    hint: string;
    abi: TAbiInput;
    error: string;
}

interface ContractFunction {
    id: number;
    abi: TAbiItem;
    name: string;
    variable?: StorageVariable;
    signature: string;
    read: boolean;
    active: boolean;
    inputs: ContractInput[];
}

interface ContractOutput {
    name: string;
    type: string;
    value: unknown;
    text: string;
    integerBits: number;
}

export class ContractFunctionsPageCtr {
    @mask.deco.attr({ type: 'boolean', default: false })
    storage: boolean;

    model = {
        storage: false,
        busy: true, error: '', name: '', address: '', chain: '', chainId: 1,
        block: 'latest' as BlockPickerValue,
        search: '', functions: [] as ContractFunction[], visible: [] as ContractFunction[],
        groups: [] as { name: string; functions: ContractFunction[] }[],
        selected: null as ContractFunction, reading: false, readError: '', result: '', hasResult: false,
        resultBlock: '', copyValue: '',
        outputs: [] as ContractOutput[]
    };
    scope = { page: this.model };
    private client = new ContractsClient();
    private abort = new AbortController();
    private requestId = 0;
    private target = '';

    onRenderStart(model, ctx) {
        this.model.storage = this.storage;
        this.target = decodeURIComponent(ctx.params.addressOrName);
        this.model.name = this.target;
        void this.load();
    }

    @mask.deco.slotPrivate()
    async load() {
        this.model.busy = true;
        this.model.error = '';
        try {
            const options = { signal: this.abort.signal };
            const chain = new URLSearchParams(location.search).get('chain');
            const installed = await this.client.list(options);
            const pkg = installed.find(item => (item.name === this.target
                || item.address.toLowerCase() === this.target.toLowerCase()) && (!chain || item.platform === chain));
            this.model.chain = chain || pkg?.platform || 'eth';
            this.model.chainId = $config.getWeb3Options(this.model.chain as any).chainId;
            this.model.name = pkg?.name || this.target;
            this.model.address = pkg?.address || (/^0x[\da-f]{40}$/i.test(this.target) ? this.target : '');
            if (this.storage) {
                const vars = await this.client.variables(this.target, this.model.chain, this.abort.signal);
                this.model.functions = vars.filter(slot => slot.name && !slot.name.endsWith('$'))
                    .map((slot, id) => this.storageEntry(slot, id));
            } else {
                const page = mask.Compo.closest(this, 'ContractPage') as unknown as ContractPageCtr;
                const abi = await page.loadAbi(pkg?.name || this.target, this.model.address, this.model.chain, options);
                if (options.signal.aborted) {
                    return;
                }
                this.model.functions = abi.filter(item => item.type === 'function').map((item, id) => ({
                    id, abi: item, name: item.name,
                    signature: FunctionFragment.from(item).format('full'),
                    read: $abiUtils.isReadMethod(item), active: false,
                    inputs: (item.inputs || []).map((input, i) => ({
                        name: input.name || `arg${i}`, type: input.type, value: '', abi: input, error: '',
                        hint: input.type.includes('[') || input.type.startsWith('tuple')
                            ? 'Enter JSON. Quote large integers to preserve precision.' : input.type === 'bool' ? 'true or false' : ''
                    }))
                }));
            }
            this.filter();
            const requested = new URLSearchParams(location.search).get(this.storage ? 'var' : 'fn');
            const functions = this.model.groups.flatMap(group => group.functions);
            const selected = functions.find(item => !item.variable && FunctionFragment.from(item.abi).format('sighash') === requested)
                || functions.find(item => item.name === requested)
                || functions[0];
            this.select(null, selected?.id);
        } catch (error) {
            if (!this.abort.signal.aborted) {
                this.model.error = error.message;
            }
        } finally {
            this.model.busy = false;
        }
    }

    private storageEntry(variable: StorageVariable, id: number): ContractFunction {
        let type = variable.type;
        const inputs: ContractInput[] = [];
        while (type.startsWith('mapping') || type.endsWith(']')) {
            const mapping = !type.endsWith(']');
            const key = mapping ? $abiType.mapping.getKeyType(type) : 'uint256';
            const name = (mapping ? 'key' : 'index') + (inputs.length + 1);
            inputs.push({ name, type: key, value: '', hint: '', error: '', abi: { name, type: key } });
            type = mapping ? $abiType.mapping.getValueType(type) : type.slice(0, type.lastIndexOf('['));
        }
        const name = variable.name;
        const outputs = type.startsWith('(') && !type.includes('mapping')
            ? $abiParser.parseArguments(type + ' ' + name)
            : [{ name, type }];
        return {
            id, name, variable, inputs, active: false, read: true,
            signature: variable.type + ' ' + name,
            abi: {
                type: 'function', name, stateMutability: 'view',
                inputs: inputs.map(input => input.abi), outputs
            }
        };
    }

    @mask.deco.slotPrivate()
    filter() {
        const search = this.model.search.trim().toLowerCase();
        this.model.visible = this.model.functions.filter(item => item.signature.toLowerCase().includes(search))
            .sort((a, b) => a.name.localeCompare(b.name) || a.signature.localeCompare(b.signature));
        this.model.groups = [
            { name: this.storage ? 'Variables' : 'Read', functions: this.model.visible.filter(item => item.read) },
            { name: 'Write', functions: this.model.visible.filter(item => !item.read) }
        ].filter(group => group.functions.length > 0);
    }

    @mask.deco.slotPrivate()
    blockChanged() {
        // Clear results from the previous block and ignore any pending response.
        this.select(null, this.model.selected?.id);
    }

    @mask.deco.slotPrivate()
    select(event, id: number) {
        this.requestId++;
        this.model.selected = this.model.functions.find(item => item.id === id) || null;
        this.model.functions.forEach(item => { item.active = item.id === id; });
        this.model.reading = false;
        this.model.readError = '';
        this.model.hasResult = false;
        this.model.result = '';
        this.model.outputs = [];
        this.updateFunctionQuery();
        if (this.model.selected?.read && this.model.selected.inputs.length === 0) {
            void this.read();
        }
    }

    private updateFunctionQuery() {
        const selected = this.model.selected;
        const url = new URL(location.href);
        if (this.storage) {
            if (selected) {
                url.searchParams.set('var', selected.name);
            } else {
                url.searchParams.delete('var');
            }
        } else if (selected) {
            const overloaded = this.model.functions.filter(item => item.name === selected.name).length > 1;
            url.searchParams.set('fn', overloaded
                ? FunctionFragment.from(selected.abi).format('sighash')
                : selected.name);
        } else {
            url.searchParams.delete('fn');
        }
        ruta.navigate(url.pathname + url.search + url.hash, { replace: true, silent: true });
        mask.Compo.signal.emitOut(this, 'functionSelected', this, [url.search]);
    }

    @mask.deco.slotPrivate()
    validateInputs() {
        this.model.selected?.inputs.forEach(input => this.validateInput(input));
    }

    private validateInput(input: ContractInput): unknown {
        input.error = '';
        try {
            let value: unknown = input.type === 'string' ? input.value : input.value.trim();
            if (!value && input.type !== 'string') {
                throw new Error(`Enter a value for ${input.name}.`);
            }
            if (input.type === 'address' && !/^0x[\da-f]{40}$/i.test(value as string)) {
                throw new Error('Enter a valid address (0x followed by 40 hexadecimal characters).');
            }
            if (input.type === 'bool') {
                if (value !== 'true' && value !== 'false') {
                    throw new Error('Enter true or false.');
                }
                value = value === 'true';
            } else if (input.type.includes('[') || input.type.startsWith('tuple')) {
                try {
                    value = JSON.parse(value as string);
                } catch {
                    throw new Error(`Enter valid JSON for ${input.type}.`);
                }
            }
            $abiUtils.serializeMethodCallData({ type: 'function', name: 'validate', inputs: [input.abi] }, [value]);
            return value;
        } catch (error) {
            input.error = error.message;
            return undefined;
        }
    }

    @mask.deco.slotPrivate()
    async read(event?: Event) {
        event?.preventDefault();
        const fn = this.model.selected;
        if (!fn?.read || this.model.reading) {
            return;
        }
        const id = ++this.requestId;
        this.model.reading = true;
        this.model.readError = '';
        this.model.hasResult = false;
        try {
            const values = fn.inputs.map(input => this.validateInput(input));
            const invalid = fn.inputs.find(input => input.error);
            if (invalid) {
                throw new Error(invalid.error);
            }
            const args = fn.inputs.map(input => input.type === 'string' ? input.value : input.value.trim());
            const options = { signal: this.abort.signal, block: this.model.block };
            if (!fn.variable) {
                $abiUtils.serializeMethodCallData(fn.abi, values);
            }
            const result = fn.variable
                ? await this.client.variable(this.target, fn.name, this.model.chain, args, options)
                : await this.client.read(this.model.address || this.target, fn.signature, this.model.chain, args, options);
            if (id === this.requestId && !this.abort.signal.aborted) {
                const block = options.block;
                this.model.resultBlock = block instanceof Date ? block.toLocaleString()
                    : block === 'latest' ? 'Latest' : '#' + block.toLocaleString('en-US');
                this.model.result = JSON.stringify(result, null, 2);
                this.model.copyValue = typeof result === 'string' ? result : this.model.result;
                const outputs = fn.abi.outputs || [];
                this.model.outputs = outputs.map((output, i) => {
                    const integer = /^uint(\d*)$/.exec(output.type);
                    const value = outputs.length === 1 ? result
                        : Array.isArray(result) ? result[i] : result?.[output.name || i];
                    return {
                        name: output.name || `Output ${i + 1}`,
                        type: output.type,
                        value,
                        text: JSON.stringify(value, null, 2) ?? 'null',
                        integerBits: integer ? Number(integer[1] || 256) : 0
                    };
                });
                this.model.hasResult = true;
            }
        } catch (error) {
            if (id === this.requestId && !this.abort.signal.aborted) {
                this.model.readError = error.message;
            }
        } finally {
            if (id === this.requestId) {
                this.model.reading = false;
            }
        }
    }

    dispose() {
        this.requestId++;
        this.abort.abort();
    }
}

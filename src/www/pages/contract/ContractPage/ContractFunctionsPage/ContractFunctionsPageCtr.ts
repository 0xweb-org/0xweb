import { ContractsClient } from '@www/clients/ContractsClient';
import { FunctionFragment } from '@dequanto/abi/fragments';
import { $abiUtils } from '@dequanto/utils/$abiUtils';
import { $config } from '@dequanto/utils/$config';
import type { TAbiItem, TAbiInput } from '@dequanto/types/TAbi';
import type { BlockPickerValue } from '@controls/BlockPicker/BlockPickerCtr';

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
    model = {
        busy: true, error: '', name: '', address: '', chain: '', chainId: 1,
        block: 'latest' as BlockPickerValue,
        search: '', functions: [] as ContractFunction[], visible: [] as ContractFunction[],
        groups: [] as { name: string; functions: ContractFunction[] }[],
        selected: null as ContractFunction, reading: false, readError: '', result: '', hasResult: false,
        outputs: [] as ContractOutput[]
    };
    scope = { page: this.model };
    private client = new ContractsClient();
    private abort = new AbortController();
    private requestId = 0;
    private target = '';

    onRenderStart(model, ctx) {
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
            const abi = await this.client.abi(pkg?.name || this.target, this.model.chain, options);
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
            this.filter();
            const requested = new URLSearchParams(location.search).get('fn');
            const functions = this.model.groups.flatMap(group => group.functions);
            const selected = functions.find(item => FunctionFragment.from(item.abi).format('sighash') === requested)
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

    @mask.deco.slotPrivate()
    filter() {
        const search = this.model.search.trim().toLowerCase();
        this.model.visible = this.model.functions.filter(item => item.signature.toLowerCase().includes(search))
            .sort((a, b) => a.name.localeCompare(b.name) || a.signature.localeCompare(b.signature));
        this.model.groups = [
            { name: 'Read', functions: this.model.visible.filter(item => item.read) },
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
        if (selected) {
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
            // Validate ABI types and integer bounds before requesting a read.
            $abiUtils.serializeMethodCallData(fn.abi, values);
            const result = await this.client.read(this.model.address || this.target, fn.signature, this.model.chain,
                fn.inputs.map(input => input.type === 'string' ? input.value : input.value.trim()), {
                    signal: this.abort.signal, block: this.model.block
                });
            if (id === this.requestId && !this.abort.signal.aborted) {
                this.model.result = JSON.stringify(result, null, 2);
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

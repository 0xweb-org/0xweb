export namespace AiContextData {
    /** Compact only recognized trace contexts. Never truncate values or drop calls. */
    export function compact(serialized: string): string {
        const context = JSON.parse(serialized);
        const root = context.data;
        if (context.type !== 'transaction' || !isCall(root)) {
            return JSON.stringify({ type: context.type, id: context.id, data: root });
        }

        const addresses: Record<string, string> = {};
        const addressIds = new Map<string, string>();
        const abis: Record<string, unknown> = {};
        const abiIds = new Map<string, string>();
        const calls: unknown[] = [];

        function encode(value: any): any {
            if (typeof value === 'string' && /^0x[0-9a-f]{40}$/i.test(value)) {
                // Preserve exact casing; references are objects, not ambiguous string aliases.
                let id = addressIds.get(value);
                if (id == null) {
                    id = `a${addressIds.size}`;
                    addressIds.set(value, id);
                    addresses[id] = value;
                }
                return { addressRef: id };
            }
            if (Array.isArray(value)) {
                return value.map(encode);
            }
            if (value != null && typeof value === 'object') {
                return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, encode(item)]));
            }
            return value;
        }

        function visit(call: any, path: string, parent: string | null) {
            const { calls: children, abi, input, ...details } = call;
            const row: any = { path, parent, ...encode(details) };
            if (abi != null) {
                const key = JSON.stringify(abi, (name, value) => name === 'internalType' ? undefined : value);
                let id = abiIds.get(key);
                if (id == null) {
                    id = `f${abiIds.size}`;
                    abiIds.set(key, id);
                    abis[id] = JSON.parse(key);
                }
                row.abiRef = id;
            }
            if (abi == null || call.args == null) {
                row.input = input;
            }
            calls.push(row);
            children.forEach((child: any, index: number) => visit(child, `${path}.${index + 1}`, path));
        }

        visit(root, '1', null);
        const compacted = JSON.stringify({
            type: context.type,
            id: context.id,
            encoding: 'Flat call tree: parent references path. Resolve addressRef in addresses and abiRef in abis. All calls and decoded values are retained. Raw input is omitted only for decoded calls; ABI internalType is omitted. Raw calldata questions for these calls cannot be answered from this context.',
            addresses, abis, calls
        });
        // Avoid increasing tiny traces while excluding UI-only suggested questions.
        const original = JSON.stringify({ type: context.type, id: context.id, data: root });
        return compacted.length < original.length ? compacted : original;
    }

    function isCall(value: any): boolean {
        return value != null && typeof value === 'object'
            && typeof value.type === 'string' && Array.isArray(value.calls)
            && value.calls.every(isCall);
    }
}

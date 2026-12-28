export namespace AiContextData {
    interface SourceFile {
        path: string;
        content: string;
    }

    /** Leave room for chat history and output in Chrome's local model. */
    export function prepare(serialized: string) {
        const { type, id, data } = JSON.parse(serialized);
        const prompt = (question: string) => question;
        if (type !== 'contract' || !Array.isArray(data?.files) || !data.files.length || serialized.length <= 12_000) {
            return { type, initial: compact(serialized), prompt };
        }

        const { files, ...metadata } = data;
        const sources: SourceFile[] = files;
        const selected = sources.find(file => file.path === data.selectedFile) ?? sources[0];
        const initial = JSON.stringify({
            type, id, data: metadata, fileCount: sources.length,
            partial: true,
            selectedFileStart: selected.content.slice(0, 4_000),
            note: 'Only excerpts are available. Each question includes matching source passages.'
        });
        return {
            type, initial,
            prompt(question: string) {
                const excerpts = findExcerpts(sources, selected, question);
                return JSON.stringify({ question, excerpts });
            }
        };
    }

    function findExcerpts(files: SourceFile[], selected: SourceFile, question: string) {
        const words = question.toLowerCase().match(/[a-z_$][\w$]*/g) ?? [];
        const terms = Array.from(new Set(words)).filter(word => word.length >= 3 && !/^(the|and|how|are|can|what|does|this|which|function|contract)$/.test(word));
        const matches: { path: string; offset: number; content: string; score: number }[] = [];
        for (const file of files) {
            // Overlap passages so declarations near a boundary retain their body.
            for (let offset = 0; offset < file.content.length; offset += 1_600) {
                const content = file.content.slice(offset, offset + 2_000);
                const lower = content.toLowerCase();
                let score = file === selected && offset >= 3_200 ? 1 : 0;
                for (const term of terms) {
                    if (lower.includes(term)) {
                        score += lower.includes('function ' + term + '(') ? 10 : 2;
                    }
                }
                if (score > 0 || (offset === 0 && file !== selected)) {
                    matches.push({ path: file.path, offset, content, score });
                }
            }
        }
        return matches.sort((a, b) => b.score - a.score).slice(0, 3)
            .map(({ path, offset, content }) => ({ path, offset, content }));
    }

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

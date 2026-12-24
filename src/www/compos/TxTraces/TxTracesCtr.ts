import { TracesClient } from '../../clients/TracesClient';
import { Fragment } from '@dequanto/abi/fragments';
import type { $traces } from '@dequanto/utils/$traces';
import type { AiAssistantCtr } from '../AiAssistant/AiAssistantCtr';

interface TraceRow {
    isEvent: boolean;
    name: string;
    status: string;
    topics: string;
    gas: string;
    gasRaw: string;
    call: $traces.TCall;
    path: string;
    indent: number;
    depth: number;
    parent: string;
    expanded: boolean;
    visible: boolean;
    matched: boolean;
    target: string;
    preview: string;
    signature: string;
    arguments: { name: string; type: string; value: string }[];
    output: string;
    abiJson: string;
}

export class TxTracesCtr {
    @mask.deco.attr({ default: null })
    tx: {
        chainId: string | number;
        from: string;
        to: string;
        data?: string;
        input?: string;
        value?: string | number | bigint;
    } | null;

    @mask.deco.attr({ type: 'number', default: null })
    block?: number;

    @mask.deco.attr({ default: null })
    result?: $traces.TTraceResult;

    model = {
        busy: false, completed: false, readOnly: false, status: 'Not traced', tone: 'info', error: '',
        rows: [] as TraceRow[], formatted: '', raw: '', chain: 1 as string | number,
        selected: null as TraceRow, search: '', failedOnly: false, tab: 'tree', visibleCount: 0,
        from: '', to: '', network: ''
    };
    private client = new TracesClient();
    private abort = new AbortController();
    private currentCall: $traces.TCall;

    @mask.deco.slotPrivate()
    askAi() {
        if (!this.model.completed || this.model.busy) {
            return;
        }
        const app = mask.Compo.closest(this, 'App');
        const assistant = mask.Compo.find(app, 'AiAssistant') as unknown as AiAssistantCtr;
        void assistant.open({
            type: 'transaction',
            id: `${this.model.chain}:${this.currentCall.to}`,
            data: this.currentCall,
            suggestedQuestions: [
                'Explain what this transaction does, step by step.',
                'Which token transfers occurred, and between which addresses?',
                'Which calls reverted, and did their failures affect the transaction?',
                'Which nested operations account for most of the gas usage?'
            ]
        });
    }

    onRenderStart() {
        this.model.readOnly = this.result != null;
        Object.assign(this.model, {
            chain: this.tx?.chainId ?? 1, from: this.tx?.from ?? '', to: this.tx?.to ?? '',
            network: this.tx == null ? 'No transaction selected' : Number(this.tx.chainId) === 1 ? 'Ethereum Mainnet' : `Chain ${Number(this.tx.chainId)}`
        });
        if (this.result != null) {
            this.model.chain = this.tx?.chainId ?? 1;
            this.showResult(this.result);
        }
    }

    @mask.deco.slotPrivate()
    async trace() {
        if (!this.tx || this.result != null || this.model.busy || this.abort.signal.aborted) {
            return;
        }
        Object.assign(this.model, {
            busy: true, completed: false, status: 'Loading and decoding traces...', tone: 'info',
            error: '', rows: [], selected: null, formatted: '', raw: '', chain: this.tx.chainId
        });
        try {
            const result = await this.client.trace({
                chainId: this.tx.chainId, from: this.tx.from, to: this.tx.to,
                data: this.tx.data ?? this.tx.input ?? '0x', value: this.tx.value ?? '0', block: this.block
            }, { signal: this.abort.signal });
            if (this.abort.signal.aborted) {
                return;
            }
            this.showResult(result);
        } catch (error) {
            if (!this.abort.signal.aborted) {
                Object.assign(this.model, { status: 'Trace failed', tone: 'error', error: error.message || String(error) });
            }
        } finally {
            if (!this.abort.signal.aborted) {
                this.model.busy = false;
            }
        }
    }

    signature(call: $traces.TCall) {
        return call.abi ? Fragment.from(call.abi).format('full') : call.method || (call.type === 'EVENT' ? 'Unknown event' : 'Unknown call');
    }

    private showResult(result: $traces.TTraceResult) {
        this.currentCall = result.call;
        const rows: TraceRow[] = [];
        this.collectCalls(result.call, rows);
        Object.assign(this.model, {
            rows, formatted: result.formatted, raw: this.json(result), completed: true,
            status: result.call.failed ? 'Transaction reverted' : 'Trace completed',
            tone: result.call.failed ? 'error' : 'success'
        });
        this.refreshRows();
    }

    @mask.deco.slotPrivate()
    select(event: Event, path: string) {
        this.model.selected = this.model.rows.find(row => row.path === path);
    }

    @mask.deco.slotPrivate()
    toggle(event: Event, path: string) {
        event.stopPropagation();
        const row = this.model.rows.find(row => row.path === path);
        this.model.selected = row;
        if (row.call.calls.length > 0) {
            row.expanded = !row.expanded;
        }
        this.refreshRows();
    }

    @mask.deco.slotPrivate()
    expandAll() {
        this.model.rows.forEach(row => row.expanded = true);
        this.refreshRows();
    }

    @mask.deco.slotPrivate()
    collapseAll() {
        this.model.rows.forEach(row => row.expanded = false);
        this.refreshRows();
    }

    @mask.deco.slotPrivate()
    filter(event: Event) {
        this.refreshRows();
    }

    @mask.deco.slotPrivate()
    filterFailed() {
        this.model.failedOnly = !this.model.failedOnly;
        this.refreshRows();
    }

    @mask.deco.slotPrivate()
    changeTab(event: Event, tab: string) {
        this.model.tab = tab;
    }

    @mask.deco.slotPrivate()
    onTreeKey(event: KeyboardEvent) {
        if ((event.target as HTMLElement).tagName === 'BUTTON') {
            return;
        }
        const rows = this.model.rows.filter(row => row.visible);
        const row = this.model.selected;
        const index = rows.indexOf(row);
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            this.model.selected = rows[Math.max(0, Math.min(rows.length - 1, index + (event.key === 'ArrowDown' ? 1 : -1)))];
        } else if (row && (event.key === 'ArrowRight' || event.key === 'ArrowLeft')) {
            event.preventDefault();
            row.expanded = event.key === 'ArrowRight';
            this.refreshRows();
        }
        const element = event.currentTarget as HTMLElement;
        element.querySelector('.is-selected')?.scrollIntoView({ block: 'nearest' });
    }

    private refreshRows() {
        const query = this.model.search.trim().toLowerCase();
        const filtering = query !== '' || this.model.failedOnly;
        const included = new Set<string>();
        const byPath = new Map(this.model.rows.map(row => [row.path, row]));
        for (const row of this.model.rows) {
            row.matched = (!this.model.failedOnly || row.call.failed)
                && `${row.call.to} ${row.call.type} ${row.signature} ${row.preview}`.toLowerCase().includes(query);
            if (row.matched) {
                let current = row;
                while (current) {
                    included.add(current.path);
                    current = byPath.get(current.parent);
                }
            }
        }
        for (const row of this.model.rows) {
            const parent = byPath.get(row.parent);
            row.visible = filtering ? included.has(row.path) : !parent || (parent.visible && parent.expanded);
        }
        this.model.visibleCount = this.model.rows.filter(row => row.visible).length;
        if (!this.model.selected?.visible) {
            this.model.selected = this.model.rows.find(row => row.visible) ?? null;
        }
    }

    json(value: unknown) {
        return JSON.stringify(value, (_key, item) => typeof item === 'bigint' ? item.toString() : item, 2);
    }

    private collectCalls(call: $traces.TCall, rows: TraceRow[], path = '1', depth = 0, parent = '') {
        const isEvent = call.type === 'EVENT';
        const inputs = call.abi && 'inputs' in call.abi ? call.abi.inputs : [];
        const args = Object.entries(call.args ?? {}).map(([name, value], index) => ({
            name, type: inputs.find(input => input.name === name)?.type ?? inputs[index]?.type ?? 'unknown',
            value: typeof value === 'string' ? value : this.json(value)
        }));
        rows.push({
            isEvent, name: call.method || (isEvent ? 'Unknown event' : 'Unknown call'),
            status: isEvent ? 'Emitted in trace' : call.failed ? 'Reverted' : 'Success',
            topics: this.json(call.topics ?? []),
            gas: call.gasUsed == null ? '—' : BigInt(call.gasUsed).toLocaleString('en-US'),
            gasRaw: call.gasUsed == null ? 'Gas used unavailable' : BigInt(call.gasUsed).toString(),
            call, path, depth, parent, indent: depth * 16, expanded: depth === 0, visible: true, matched: true,
            target: call.to ? `${call.to.slice(0, 6)}…${call.to.slice(-4)}` : 'Contract creation',
            preview: args.map(arg => `${arg.name}=${arg.value}`).join(', ') || '—',
            signature: this.signature(call), arguments: args, output: this.json(call.return), abiJson: this.json(call.abi)
        });
        for (const [index, child] of call.calls.entries()) {
            this.collectCalls(child, rows, `${path}.${index + 1}`, depth + 1, path);
        }
    }

    dispose() {
        this.abort.abort();
    }
}

import { LiveEventsChart } from './LiveEventsChart';
import { EventBucket, HistoryEventsChart } from './HistoryEventsChart';
import type { EventSummary } from '../../../../../services/ContractEventSummary';
import { ContractsClient } from '../../../../clients/ContractsClient';
import { EventsClient } from '../../../../clients/EventsClient';
import { $date } from '@dequanto/utils/$date';
import { $config } from '@dequanto/utils/$config';
import { EventFragment } from '@dequanto/abi/fragments';
import { ContractEventsData, EventFilter } from './ContractEventsData';
import type { TAbiItem } from '@dequanto/types/TAbi';

export class ContractEventsPageCtr {
    @mask.deco.attr({ type: 'boolean', default: false })
    streaming: boolean;

    scope = { eventChain: 1 };
    private root: HTMLElement;
    private chart: LiveEventsChart;
    private summary: EventSummary;
    private summaryRequest: AbortController;
    private bucket: EventBucket;
    private cursors: string[] = [null];
    private frame: number;
    private arrivals = new Map<string, ReturnType<typeof ContractEventsData.row>>();
    private liveRows: ReturnType<typeof ContractEventsData.row>[] = [];
    model = {
        indexing: false, percent: 0, progressText: '', newer: false,
        interval: 'auto', activity: '', activityNote: '', bucketTitle: '',
        preset: '7', duration: '', snapshotTime: '',
        liveLimit: 1_000,
        rangeSeconds: '60',
        initializing: true, busy: false, error: '', event: '', events: [] as { key: string; label: string; abi: TAbiItem }[],
        filters: [] as EventFilter[], from: '', to: '', rows: [] as ReturnType<typeof ContractEventsData.row>[], streaming: false, cursor: null as string,
        loaded: false, coverage: '', live: 'Connecting', liveNote: '', chainId: 1, copiedTx: ''
    };
    private address: string;
    private chain: string;
    private abis: TAbiItem[] = [];
    private byTopic = new Map<string, TAbiItem>();
    private explorer = '';
    private client = new EventsClient();
    private init = new AbortController();
    private request: AbortController;
    private stopLive: () => void;
    private active = true;
    private routePath: string;
    private applied: {
        abi: TAbiItem; filters: EventFilter[]; from: string; to: string;
        event: string; params?: Record<string, unknown>; topics: (string | null)[];
    };

    onRenderStart(model, ctx) {
        this.model.streaming = this.streaming;
        this.routePath = location.pathname;
        this.setDates();
        void this.initialize(ctx.params.addressOrName);
    }

    onRenderEnd(elements: HTMLElement[]) {
        this.root = elements[0];
    }

    private setDates() {
        this.model.to = this.localDate(new Date());
        this.model.preset = '7';
        this.presetChanged();
    }

    private localDate(date: Date, days = 0) {
        const shifted = new Date(date.getTime() + days * 86_400_000);
        return new Date(shifted.getTime() - shifted.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
    }

    @mask.deco.slotPrivate()
    presetChanged() {
        const to = new Date(this.model.to);
        if (Number.isFinite(+to) && this.model.preset) {
            this.model.from = this.localDate(to, -Number(this.model.preset));
        }
        this.updateDuration();
    }

    @mask.deco.slotPrivate()
    fromChanged() {
        const from = new Date(this.model.from);
        if (from > new Date(this.model.to)) {
            this.model.to = this.localDate(from, 1);
        }
        this.updateDuration();
    }

    @mask.deco.slotPrivate()
    toChanged() {
        const to = new Date(this.model.to);
        if (to < new Date(this.model.from)) {
            this.model.from = this.localDate(to, -1);
        }
        this.updateDuration();
    }

    private updateDuration() {
        const ms = +new Date(this.model.to) - +new Date(this.model.from);
        const days = ms / 86_400_000;
        this.model.preset = [1, 7, 30].includes(days) ? String(days) : '';
        this.model.duration = Number.isFinite(ms) ? ($date.formatTimespan(ms) || '0s') : '';
    }

    private async initialize(target: string) {
        try {
            const client = new ContractsClient();
            const options = { signal: this.init.signal };
            const chain = new URLSearchParams(location.search).get('chain');
            const installed = await client.list(options);
            const pkg = installed.find(x => (x.name === target || x.address.toLowerCase() === target.toLowerCase()) && (!chain || x.platform === chain));
            this.chain = chain || pkg?.platform || 'eth';
            this.address = pkg?.address || target;
            if (!/^0x[\da-f]{40}$/i.test(this.address)) {
                throw new Error('Contract address could not be resolved.');
            }
            this.model.chainId = $config.getWeb3Options(this.chain as any).chainId;
            this.scope.eventChain = this.model.chainId;
            const explorer = $config.get(`blockchainExplorer.${this.chain}.url`);
            this.explorer = typeof explorer === 'string' && /^https?:\/\//.test(explorer) ? explorer : '';
            this.abis = (await client.abi(pkg?.name || target, this.chain, options)).filter(x => x.type === 'event');
            if (this.init.signal.aborted) {
                return;
            }
            this.model.events = this.abis.map(abi => {
                const fragment = EventFragment.from(abi);
                this.byTopic.set(fragment.topicHash.toLowerCase(), abi);
                return { abi, key: fragment.format('sighash'), label: fragment.format('full') };
            })
                .sort((a, b) => a.key.localeCompare(b.key));
            this.model.initializing = false;
            if (this.active) {
                await this.load();
            }
        } catch (error) {
            if (!this.init.signal.aborted) {
                this.model.error = error.message;
                this.model.live = 'Live unavailable';
                this.model.initializing = false;
            }
        }
    }

    @mask.deco.slotPrivate()
    eventChanged() {
        this.model.filters = ContractEventsData.filters(this.model.events.find(x => x.key === this.model.event)?.abi);
    }

    @mask.deco.slotPrivate()
    reset() {
        this.model.event = '';
        this.eventChanged();
        this.setDates();
        void this.load();
    }

    @mask.deco.slotPrivate()
    async load() {
        await this.startLoad();
    }

    private async startLoad() {
        try {
            const selected = this.model.events.find(x => x.key === this.model.event);
            if (this.model.event && !selected) {
                throw new Error('Choose an event from the contract ABI, or clear the event field for all events.');
            }
            const from = new Date(this.model.from), to = new Date(this.model.to);
            if (!this.streaming && (!Number.isFinite(+from) || !Number.isFinite(+to) || from > to || +to > Date.now())) {
                throw new Error('Select valid dates: From must precede To, and To cannot be in the future.');
            }
            const { params, topics } = ContractEventsData.query(selected?.abi, this.model.filters, this.streaming);
            this.applied = {
                abi: selected?.abi, filters: this.model.filters.map(x => ({ ...x })), topics,
                event: selected?.key ?? '*', params,
                from: from.toISOString(), to: to.toISOString()
            };
            this.model.rows = [];
            this.summaryRequest?.abort();
            this.summary = null;
            this.bucket = null;
            this.model.bucketTitle = this.model.activity = this.model.activityNote = '';
            this.model.indexing = false;
            this.clearHistoryChart();
            this.arrivals.clear();
            this.liveRows = [];
            this.model.snapshotTime = '';
            this.model.cursor = null;
            this.model.loaded = false;
            this.model.coverage = '';
            if (this.streaming) {
                this.listen();
            } else {
                this.resetPages();
                const applied = this.applied;
                await this.fetchPage(0);
                if (this.active && this.applied === applied && this.model.loaded) {
                    void this.refreshSummary();
                }
            }
        } catch (error) {
            this.model.error = error.message;
        }
    }

    private resetPages() {
        this.cursors = [null];
        this.model.cursor = null;
        this.model.newer = false;
        this.model.loaded = false;
        this.model.rows = [];
        this.model.coverage = '';
    }

    @mask.deco.slotPrivate()
    previous() {
        if (!this.model.busy && this.model.cursor) {
            void this.fetchPage(this.cursors.length);
        }
    }

    @mask.deco.slotPrivate()
    newer() {
        if (!this.model.busy && this.cursors.length > 1) {
            void this.fetchPage(this.cursors.length - 2);
        }
    }

    @mask.deco.slotPrivate()
    cancelIndexing() {
        this.summaryRequest?.abort();
        this.model.indexing = false;
        this.model.activityNote = 'Cancelled · Partial results';
    }

    @mask.deco.slotPrivate()
    changeInterval() {
        if (this.bucket) {
            this.clearBucket();
        }
        void this.refreshSummary();
    }

    @mask.deco.slotPrivate()
    async refreshSummary() {
        if (!this.applied || this.streaming) {
            return;
        }
        this.summaryRequest?.abort();
        const request = this.summaryRequest = new AbortController();
        const timeout = new AbortController();
        const onTimeout = () => timeout.abort(new Error('No activity update for two minutes. Try a shorter range.'));
        let timer = setTimeout(onTimeout, 120_000);
        this.model.indexing = true;
        this.model.percent = 0;
        this.model.activityNote = '';
        this.model.progressText = 'Finding the first and last blocks…';
        const { from, to, event, params, filters } = this.applied;
        const values = {};
        filters.forEach((field, i) => {
            if (!field.abi.indexed && field.value.trim()) {
                values[i] = field.value;
            }
        });
        try {
            const stream = this.client.summary(this.address, this.abis, {
                chain: this.chain, from, to, event, params, values, interval: this.model.interval
            }, AbortSignal.any([request.signal, timeout.signal]));
            for await (const chunk of stream) {
                clearTimeout(timer);
                request.signal.throwIfAborted();
                const { loaded, total } = chunk.blocks;
                this.model.percent = total ? Math.floor(100_000 * loaded / total) / 1_000 : 0;
                const eta = chunk.timeLeftSeconds == null ? '' : ' · ~' + chunk.timeLeftSeconds + 's left';
                this.model.progressText = loaded.toLocaleString() + ' / ' + total.toLocaleString() + ' blocks' + eta
                    + ' · ' + chunk.cached.toLocaleString() + ' cached · ' + chunk.fetched.toLocaleString() + ' fetched';
                this.summary = chunk.summary;
                this.model.activity = this.summary.total.toLocaleString() + ' events · ' + HistoryEventsChart.duration(this.summary.interval) + ' per cell';
                this.renderHistoryChart();
                if (chunk.type === 'completed') {
                    this.model.activityNote = this.summary.total ? '' : 'No matching events in this range.';
                    return;
                }
                timer = setTimeout(onTimeout, 120_000);
            }
            throw new Error('The activity stream ended before indexing finished.');
        } catch (error) {
            if (!request.signal.aborted) {
                this.model.activityNote = (timeout.signal.reason ?? error).message;
            }
        } finally {
            clearTimeout(timer);
            if (!request.signal.aborted) {
                this.model.indexing = false;
            }
        }
    }

    @mask.deco.slotPrivate()
    clearBucket() {
        this.selectBucket(null);
    }

    private selectBucket(bucket: EventBucket) {
        this.bucket = bucket;
        this.model.bucketTitle = bucket?.title ?? '';
        this.resetPages();
        this.renderHistoryChart();
        void this.fetchPage(0);
    }

    private async fetchPage(index: number) {
        this.request?.abort();
        const request = this.request = new AbortController();
        this.model.busy = true;
        this.model.error = '';
        const cursor = index === this.cursors.length ? this.model.cursor : this.cursors[index];
        const { abi, filters, params } = this.applied;
        const event = this.bucket?.signature ?? this.applied.event;
        try {
            const page = await this.client.loadParsed(this.address, this.abis, {
                chain: this.chain, from: this.bucket?.from ?? this.applied.from, to: this.bucket?.to ?? this.applied.to,
                event, params, cursor
            }, request.signal);
            request.signal.throwIfAborted();
            this.model.rows = page.logs.filter(log => !this.bucket || event !== '*' || log.event === '<unknown>')
                .map(item => ContractEventsData.parsedRow(item, this.byTopic, this.explorer))
                .filter(row => ContractEventsData.matches(row, abi, filters));
            this.cursors.length = index;
            this.cursors.push(cursor);
            this.model.newer = index > 0;
            this.model.cursor = page.next;
            this.model.loaded = true;
            this.model.coverage = page.scanned ? 'Blocks ' + page.scanned.fromBlock + '–' + page.scanned.toBlock : '';
        } catch (error) {
            if (!request.signal.aborted) {
                this.model.error = error.message;
            }
        } finally {
            if (!request.signal.aborted) {
                this.model.busy = false;
            }
        }
    }

    private clearHistoryChart() {
        this.root?.querySelector('.events-history-chart')?.replaceChildren();
    }

    private renderHistoryChart() {
        if (this.root && this.summary && this.active) {
            HistoryEventsChart.render(this.root, this.summary, this.bucket, bucket => this.selectBucket(bucket));
        }
    }

    @mask.deco.slotPrivate()
    changeRange() {
        if (this.chart) {
            this.chart.rangeSeconds = Number(this.model.rangeSeconds);
            this.chart.update(this.liveRows);
        }
    }

    @mask.deco.slotPrivate()
    showAllEvents() {
        this.model.snapshotTime = '';
        this.model.rows = this.liveRows;
    }

    private listen() {
        this.pauseStream();
        if (!this.active || !this.applied) {
            return;
        }
        this.chart = new LiveEventsChart(this.root, Number(this.model.rangeSeconds));
        this.chart.start(() => this.liveRows, keys => {
            const selected = this.liveRows.filter(row => keys.has(row.key));
            if (selected.length) {
                this.model.snapshotTime = selected[0].time;
                this.model.rows = selected;
            }
        });
        this.stopLive = this.client.listen(this.address, this.applied.topics, this.model.chainId, log => {
            const row = ContractEventsData.row(log, this.abis, this.explorer);
            if (log.removed) {
                if (!this.arrivals.delete(row.key)) {
                    return;
                }
                if (this.model.snapshotTime && this.model.rows.some(x => x.key === row.key)) {
                    this.model.rows = this.model.rows.filter(x => x.key !== row.key);
                }
            } else {
                if (this.arrivals.has(row.key) || !ContractEventsData.matches(row, this.applied.abi, this.applied.filters)) {
                    return;
                }
                const now = new Date(Date.now());
                row.time = now.toLocaleTimeString();
                row.arrival = Math.floor(now.getTime() / 1_000) * 1_000;
                if (row.arrival !== this.lastSecond) {
                    this.lastSecond = row.arrival;
                    this.color = '#' + [0, 1, 2].map(() => Math.floor(35 + Math.random() * 155).toString(16)).join('');
                }
                row.color = this.color;
                this.arrivals.set(row.key, row);
                if (this.arrivals.size > this.model.liveLimit) {
                    this.arrivals.delete(this.arrivals.keys().next().value);
                }
            }
            if (!this.frame) {
                this.frame = requestAnimationFrame(() => {
                    this.frame = 0;
                    this.liveRows = [...this.arrivals.values()].reverse();
                    if (!this.model.snapshotTime) {
                        this.model.rows = this.liveRows;
                    }
                    this.chart.update(this.liveRows);
                });
            }
        }, (status, description) => {
            this.model.live = status;
            this.model.liveNote = description ?? '';
        });
    }

    private lastSecond = 0;
    private color = '';

    private pauseStream() {
        this.stopLive?.();
        this.stopLive = null;
        cancelAnimationFrame(this.frame);
        this.frame = 0;
        this.chart?.dispose();
        this.chart = null;
    }

    @mask.deco.slotPrivate()
    rememberExpanded(event: Event) {
        const element = event.target as HTMLDetailsElement;
        const row = this.model.rows.find(x => x.key === element.dataset.eventKey);
        if (row) {
            row.expanded = element.open;
        }
    }

    @mask.deco.slotPrivate()
    async copyTransaction(event, hash: string) {
        try {
            await navigator.clipboard.writeText(hash);
            this.model.copiedTx = hash;
        } catch {
            this.model.error = 'Could not copy the transaction hash. Select and copy the full hash below.';
        }
    }

    @mask.deco.slot()
    viewDeactivation() {
        this.active = false;
        if (this.model.indexing) {
            this.cancelIndexing();
        }
        this.clearHistoryChart();
        this.pauseStream();
        this.request?.abort();
        this.model.busy = false;
        this.model.indexing = false;
        this.model.live = 'Paused';
        this.model.liveNote = '';
    }

    @mask.deco.slot()
    viewActivation() {
        if (location.pathname !== this.routePath) {
            return;
        }
        const wasActive = this.active;
        this.active = true;
        if (!wasActive && !this.model.initializing) {
            if (this.streaming && this.applied) {
                this.listen();
            } else if (!this.model.loaded) {
                void this.load();
            } else if (!this.streaming) {
                this.renderHistoryChart();
            }
        }
    }

    dispose() {
        this.active = false;
        this.summaryRequest?.abort();
        this.clearHistoryChart();
        this.init.abort();
        this.request?.abort();
        this.pauseStream();
    }
}

import { TimelineDataLoader } from './TimelineDataLoader';
import type { TimelineChartCtr } from '../TimelineChart/TimelineChartCtr';
import type { TAbiItem } from '@dequanto/types/TAbi';
import type { ContractTimelinePoint } from '../../clients/ContractsClient';
import { $config } from '@dequanto/utils/$config';
import { $date } from '@dequanto/utils/$date';

export class TimelineChartViewerCtr {
    scope = { timeline: this };

    formatTimespan(from: string, to: string): string {
        const duration = new Date(to).getTime() - new Date(from).getTime();
        if (!Number.isFinite(duration) || duration < 0) {
            return '';
        }
        return $date.formatTimespan(duration) || '0s';
    }

    @mask.deco.attr()
    address: string;

    @mask.deco.attr({ default: 'eth' })
    chain: string;

    @mask.deco.attr()
    abi: TAbiItem;

    @mask.deco.attr({ default: null })
    args: string[];

    @mask.deco.attr({ name: 'argument-inputs', default: null })
    argumentInputs: { name: string; type: string; value: string }[];

    @mask.deco.attr({ name: 'auto-load', type: 'boolean', default: false })
    autoLoad: boolean;

    @mask.deco.attr({ default: null })
    from: Date;

    @mask.deco.attr({ default: null })
    to: Date;

    @mask.deco.attr({ default: '6h' })
    interval: string;

    @mask.deco.refCompo('TimelineChart')
    chart: TimelineChartCtr;

    model = {
        fromTimestamp: '', toTimestamp: '', interval: '6h', busy: false, error: '',
        points: null as ContractTimelinePoint[], failures: [] as { block: number; message: string }[], missingTimestamps: 0,
        snapshots: false, inputs: [] as { name: string; type: string; value: string }[]
    };
    private loader = new TimelineDataLoader();
    private abort: AbortController;
    private requestId = 0;
    private initialized = false;

    onRenderStart() {
        const now = new Date();
        this.model.toTimestamp = this.formatDate(this.to ?? now);
        this.model.fromTimestamp = this.formatDate(this.from ?? new Date(now.getTime() - 7 * 24 * 60 * 60 * 1_000));
        this.model.interval = this.interval;
        this.model.snapshots = this.abi.outputs?.some(output => !/^u?int\d*$/.test(output.type)) ?? false;
        this.model.inputs = this.argumentInputs ?? (this.abi.inputs ?? []).map((input, i) => ({ name: input.name || `arg${i}`, type: input.type, value: this.args?.[i] ?? '' }));
    }

    @mask.deco.slotPrivate()
    domInsert() {
        if (this.autoLoad && !this.initialized) {
            this.initialized = true;
            void this.refresh();
        }
    }

    @mask.deco.slotPrivate()
    async refresh() {
        this.abort?.abort();
        const abort = this.abort = new AbortController();
        const id = ++this.requestId;
        try {
            this.chart.clear();
            Object.assign(this.model, { busy: true, error: '', points: null, failures: [], missingTimestamps: 0 });
            const points = await this.loader.load({
                address: this.address, chain: this.chain, abi: this.abi, args: this.model.inputs.map(input => input.value),
                fromTimestamp: new Date(this.model.fromTimestamp), toTimestamp: new Date(this.model.toTimestamp), interval: this.model.interval
            }, abort.signal);
            if (id !== this.requestId || abort.signal.aborted) {
                return;
            }
            this.model.failures = points.filter(point => point.error != null)
                .map(point => ({ block: point.block.number, message: point.error.message }));
            this.model.missingTimestamps = points.filter(point => point.block.timestamp == null).length;
            this.model.points = points;
            await this.chart.setData(points, this.abi, $config.getWeb3Options(this.chain as any).chainId);
        } catch (error) {
            if (id === this.requestId && !abort.signal.aborted) {
                this.model.error = error.message || String(error);
            }
        } finally {
            if (id === this.requestId && !abort.signal.aborted) {
                this.model.busy = false;
            }
        }
    }

    dispose() {
        ++this.requestId;
        this.abort?.abort();
    }

    private formatDate(date: Date) {
        const pad = (value: number) => String(value).padStart(2, '0');
        return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
    }
}

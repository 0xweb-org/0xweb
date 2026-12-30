import { TimelineDataLoader } from './TimelineDataLoader';
import type { TimelineChartCtr } from '../TimelineChart/TimelineChartCtr';
import type { TAbiItem } from '@dequanto/types/TAbi';
import type { ContractTimelinePoint } from '../../clients/ContractsClient';
import { $config } from '@dequanto/utils/$config';
import { UiDateRangeData } from '../../controls/ui/UiDateRangeData';

export class TimelineChartViewerCtr {
    @mask.deco.attr()
    address: string;

    @mask.deco.attr({ default: 'eth' })
    chain: string;

    @mask.deco.attr()
    abi: TAbiItem;

    @mask.deco.attr({ default: '' })
    variable: string;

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
        range: { from: '', to: '' }, interval: '6h', busy: false, error: '',
        points: null as ContractTimelinePoint[], failures: [] as { block: number; message: string }[], missingTimestamps: 0,
        snapshots: false, inputs: [] as { name: string; type: string; value: string }[]
    };
    private loader = new TimelineDataLoader();
    private abort: AbortController;
    private requestId = 0;
    private initialized = false;

    onRenderStart() {
        this.model.range = UiDateRangeData.create(this.from, this.to ?? new Date());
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
                address: this.address, chain: this.chain, abi: this.abi, variable: this.variable, args: this.model.inputs.map(input => input.value),
                fromTimestamp: new Date(this.model.range.from), toTimestamp: new Date(this.model.range.to), interval: this.model.interval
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
}

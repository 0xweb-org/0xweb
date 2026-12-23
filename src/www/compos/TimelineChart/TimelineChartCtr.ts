import type ApexCharts from 'apexcharts';
import type { ContractTimelinePoint } from '../../clients/ContractsClient';
import type { TAbiItem } from '@dequanto/types/TAbi';
import { TimelineChartData, TimelineField } from './TimelineChartData';
import { TimelineChartTooltip, TimelineTooltipField } from './TimelineChartTooltip';
import { TimelineChartScale } from './TimelineChartScale';
import { $number } from '@dequanto/utils/$number';

export class TimelineChartCtr {
    private points: ContractTimelinePoint[] = [];
    private abi: TAbiItem;
    private selectedPoint: ContractTimelinePoint;
    private scaleKey = '';

    model = { error: '', selected: false, timestamp: '', block: null as number, chainId: 1,
        fields: [] as (TimelineTooltipField & { kind: string; numberValue: number })[],
        scales: [] as { name: string; color: string; mode: string; custom: string; decimals: number; autoLabel: string; error: string }[] };
    private chart: ApexCharts;
    private disposed = false;
    private element: HTMLElement;

    onRenderEnd(elements: HTMLElement[]) {
        this.element = elements[0].querySelector('.timeline-chart-canvas');
    }

    async setData(points: ContractTimelinePoint[], abi: TAbiItem, chainId = 1) {
        this.clear();
        this.points = points;
        this.abi = abi;
        const key = JSON.stringify(abi);
        if (key !== this.scaleKey) {
            this.scaleKey = key;
            this.model.scales = TimelineChartData.fields(abi)
                .map((field, i) => ({ ...field, color: ['#2563eb', '#16a34a', '#9333ea', '#d97706', '#db2777', '#0891b2'][i % 6] }))
                .filter(field => field.numeric)
                .map(field => ({ name: field.name, color: field.color, mode: 'auto', custom: '18', decimals: 0, autoLabel: 'Raw', error: '' }));
        }
        this.resolveScales();
        this.model.chainId = chainId;
        if (this.element?.isConnected && points.length > 0) {
            await this.domInsert();
        }
    }

    clear() {
        this.chart?.destroy();
        this.element?.replaceChildren();
        this.chart = null;
        this.points = [];
        this.model.error = '';
        this.model.selected = false;
        this.selectedPoint = null;
    }

    private resolveScales() {
        const fields = TimelineChartData.fields(this.abi);
        for (const scale of this.model.scales) {
            try {
                const field = fields.find(field => field.name === scale.name);
                const values = this.points.map(point => point.error ? null : field.value(point.value));
                const automatic = TimelineChartScale.decimals(values, 'auto', '');
                scale.autoLabel = automatic === 0 ? 'Raw' : TimelineChartScale.suffix(automatic).trim().slice(1);
                scale.decimals = TimelineChartScale.decimals(values, scale.mode, String(scale.custom));
                scale.error = '';
            } catch (error) {
                scale.error = error.message;
            }
        }
    }

    @mask.deco.slotPrivate()
    async changeScale() {
        this.resolveScales();
        if (this.model.scales.some(scale => scale.error)) {
            return;
        }
        this.chart?.destroy();
        this.chart = null;
        this.element.replaceChildren();
        if (this.selectedPoint) {
            this.selectPoint(this.selectedPoint, this.model.fields);
        }
        await this.domInsert();
    }

    private decimals(name: string) {
        return this.model.scales.find(scale => scale.name === name)?.decimals ?? 0;
    }

    private plot(value: string | null, name: string) {
        return value == null ? null : Number(TimelineChartScale.format(value, this.decimals(name)));
    }

    private displayFields(fields: TimelineTooltipField[]) {
        return fields.map(field => {
            const decimals = this.decimals(field.name);
            return { ...field, display: field.value != null && /^u?int\d*$/.test(field.type) && decimals > 0
                ? $number.humanize(Number(TimelineChartScale.format(field.value, decimals))) + TimelineChartScale.suffix(decimals) : null };
        });
    }

    @mask.deco.slotPrivate()
    async domInsert() {
        if (this.chart || this.disposed || this.points.length === 0) {
            return;
        }
        try {
            const Chart = (globalThis as any).ApexCharts as typeof ApexCharts;
            if (!Chart) {
                throw new Error('ApexCharts is not loaded.');
            }
            const outputs = this.abi.outputs ?? [];
            const points = this.points.filter(point => point.block.timestamp != null)
                .sort((a, b) => a.block.timestamp - b.block.timestamp);
            if (outputs.length > 1 || outputs[0]?.type === 'tuple') {
                this.chart = this.createMixed(Chart, points, TimelineChartData.fields(this.abi));
                await this.chart.render();
                return;
            }
            if (outputs.length === 1 && /^(address|bool|string|bytes\d*)$/.test(outputs[0].type)) {
                this.chart = this.createSnapshots(Chart, points);
                await this.chart.render();
                return;
            }
            if (outputs.length === 0 || outputs.some(output => !/^(?:u?int)(?:\d+)?$/.test(output.type))) {
                throw new Error('Choose numeric outputs or a single address, boolean, string, or bytes output.');
            }
            const values = outputs.map((_output, i) => points.map(point => {
                if (point.error || point.value == null) {
                    return null;
                }
                const value = outputs.length === 1 ? point.value : (point.value as unknown[])[i];
                if (!/^-?\d+$/.test(String(value)) || !Number.isFinite(Number(value))) {
                    return null;
                }
                return String(value);
            }));
            this.chart = new Chart(this.createMount(), {
                chart: { type: 'line', height: 340, animations: { enabled: false }, toolbar: { show: false }, zoom: { enabled: false },
                    events: { dataPointSelection: (_event, _chart, { dataPointIndex }) => this.selectPoint(points[dataPointIndex], outputs.map((output, i) => ({
                        name: output.name || this.abi.name, type: output.type, value: values[i][dataPointIndex], color: ['#2563eb', '#16a34a', '#9333ea'][i % 3]
                    }))) }
                },
                series: outputs.map((output, i) => ({
                    name: output.name || (outputs.length === 1 ? this.abi.name : `Output ${i + 1}`),
                    data: points.map((point, j) => ({ x: point.block.timestamp * 1_000, y: values[i][j] == null ? null : this.plot(values[i][j], output.name || this.abi.name) }))
                })),
                colors: ['#2563eb', '#16a34a', '#9333ea'],
                stroke: { width: 2, curve: 'straight' },
                markers: { size: 2 },
                xaxis: { type: 'datetime', labels: { datetimeUTC: false } },
                yaxis: { title: { text: (outputs[0].name || this.abi.name) + TimelineChartScale.suffix(this.decimals(outputs[0].name || this.abi.name)) }, labels: { formatter: TimelineChartScale.tick } },
                tooltip: {
                    shared: false, intersect: true,
                    custom: ({ dataPointIndex }) => TimelineChartTooltip.create(points[dataPointIndex], this.displayFields(outputs.map((output, i) => ({
                        name: output.name || this.abi.name, type: output.type, value: values[i][dataPointIndex],
                        color: ['#2563eb', '#16a34a', '#9333ea'][i % 3]
                    })))),
                    x: { format: 'dd MMM yyyy HH:mm:ss' },
                    y: { formatter: (_value: number, context) => values[context.seriesIndex][context.dataPointIndex] ?? 'Unavailable' }
                },
                noData: { text: 'No timestamped samples to display' }
            });
            await this.chart.render();
        } catch (error) {
            if (!this.disposed) {
                this.model.error = error.message || String(error);
            }
        }
    }

    private createMixed(Chart: typeof ApexCharts, points: ContractTimelinePoint[], fields: TimelineField[]) {
        if (fields.length === 0) {
            throw new Error('No scalar output fields to display.');
        }
        const values = fields.map(field => points.map(point => point.error ? null : field.value(point.value)));
        const categories = fields.filter(field => !field.numeric);
        const palette = ['#2563eb', '#16a34a', '#9333ea', '#d97706', '#db2777', '#0891b2'];
        return new Chart(this.createMount(), {
            chart: {
                type: 'line', height: 380, animations: { enabled: false }, toolbar: { show: false }, zoom: { enabled: false },
                events: {
                    dataPointSelection: (_event, _chart, { seriesIndex, dataPointIndex }) => {
                        const field = fields[seriesIndex];
                        const point = points[dataPointIndex];
                        const value = values[seriesIndex]?.[dataPointIndex];
                        if (!field || !point || value == null) {
                            return;
                        }
                        this.selectPoint(point, fields.map((item, i) => ({ name: item.name, type: item.type, value: values[i][dataPointIndex], color: palette[i % palette.length] })));
                    }
                }
            },
            series: fields.map((field, i) => ({
                name: field.name, type: field.numeric ? 'line' : 'scatter',
                data: points.map((point, j) => ({
                    x: point.block.timestamp * 1_000,
                    y: values[i][j] == null ? null : field.numeric ? this.plot(values[i][j], field.name) : categories.indexOf(field) + 1
                }))
            })),
            colors: fields.map((_field, i) => palette[i % palette.length]),
            stroke: { width: fields.map(field => field.numeric ? 2 : 0), curve: 'straight' },
            markers: { size: fields.map(field => field.numeric ? 3 : 7) },
            xaxis: { type: 'datetime', labels: { datetimeUTC: false } },
            yaxis: fields.map((field, i) => field.numeric ? {
                seriesName: field.name, show: true, opposite: i % 2 === 1,
                title: { text: field.name + TimelineChartScale.suffix(this.decimals(field.name)) },
                labels: { style: { colors: palette[i % palette.length] }, formatter: TimelineChartScale.tick }
            } : {
                seriesName: field.name, show: false, min: 0, max: Math.max(10, categories.length * 5)
            }),
            tooltip: {
                shared: false, intersect: true,
                custom: ({ dataPointIndex }) => {
                    return TimelineChartTooltip.create(points[dataPointIndex], this.displayFields(fields.map((field, i) => ({
                        name: field.name, type: field.type, value: values[i][dataPointIndex], color: palette[i % palette.length]
                    }))));
                }
            },
            noData: { text: 'No timestamped samples to display' }
        });
    }

    private createSnapshots(Chart: typeof ApexCharts, points: ContractTimelinePoint[]) {
        const samples = points.filter(point => !point.error && point.value != null);
        const palette = ['#2563eb', '#16a34a', '#9333ea', '#d97706', '#db2777', '#0891b2'];
        const colors = new Map<string, string>();
        const color = (value: unknown) => {
            const key = this.abi.outputs[0].type === 'address' ? String(value).toLowerCase() : String(value);
            if (!colors.has(key)) {
                colors.set(key, palette[colors.size % palette.length]);
            }
            return colors.get(key);
        };
        return new Chart(this.createMount(), {
            chart: {
                type: 'scatter', height: 190, animations: { enabled: false }, toolbar: { show: false }, zoom: { enabled: false },
                events: {
                    dataPointSelection: (_event, _chart, { dataPointIndex }) => {
                        const point = samples[dataPointIndex];
                        if (!point) {
                            return;
                        }
                        this.selectPoint(point, [{ name: this.abi.name, type: this.abi.outputs[0].type, value: String(point.value), color: color(point.value) }]);
                    }
                }
            },
            series: [{ name: this.abi.name, data: samples.map(point => ({ x: point.block.timestamp * 1_000, y: 1 })) }],
            markers: {
                size: 7,
                discrete: samples.map((point, i) => ({ seriesIndex: 0, dataPointIndex: i, fillColor: color(point.value), strokeColor: '#fff', size: 7 }))
            },
            xaxis: {
                type: 'datetime', labels: { datetimeUTC: false },
                min: points.length > 0 ? points[0].block.timestamp * 1_000 : undefined,
                max: points.length > 0 ? points.at(-1).block.timestamp * 1_000 : undefined
            },
            yaxis: { show: false, min: 0, max: 2 },
            grid: { yaxis: { lines: { show: false } } },
            tooltip: {
                shared: false, intersect: true,
                custom: ({ dataPointIndex }) => {
                    const point = samples[dataPointIndex];
                    return TimelineChartTooltip.create(point, point ? [{
                        name: this.abi.name, type: this.abi.outputs[0].type, value: String(point.value), color: color(point.value)
                    }] : []);
                }
            },
            noData: { text: 'No successful snapshots to display' }
        });
    }

    private selectPoint(point: ContractTimelinePoint, fields: TimelineTooltipField[]) {
        if (!point || point.error) {
            return;
        }
        this.model.timestamp = new Date(point.block.timestamp * 1_000).toLocaleString();
        this.model.block = point.block.number;
        this.selectedPoint = point;
        this.model.fields = this.displayFields(fields).map(field => {
            const integer = /^u?int(\d*)$/.exec(field.type);
            const numberValue = integer && field.value != null ? Number(field.value) : null;
            const kind = field.value == null ? 'unavailable' : integer
                ? (Number(integer[1] || 256) >= 64 || !Number.isSafeInteger(numberValue) ? 'bigint' : 'number')
                : field.type;
            return { ...field, kind, numberValue };
        });
        this.model.selected = true;
    }

    private createMount() {
        return this.element.appendChild(document.createElement('div'));
    }

    dispose() {
        this.disposed = true;
        this.chart?.destroy();
    }
}

import type ApexCharts from 'apexcharts';

interface Arrival {
    key: string;
    arrival: number;
    color: string;
    name: string;
}

interface Snapshot {
    keys: Set<string>;
    x: number;
    y: number;
    color: string;
    events: Map<string, number>;
}

export class LiveEventsChart {
    private chart: ApexCharts;
    private timer: ReturnType<typeof setInterval>;
    private hovered = false;
    private groups: Snapshot[] = [];

    constructor(private root: HTMLElement, public rangeSeconds: number) {}

    start(rows: () => Arrival[], select: (keys: ReadonlySet<string>) => void) {
        const Chart = (globalThis as any).ApexCharts as typeof ApexCharts;
        this.chart = new Chart(this.root.querySelector('.events-chart'), {
            chart: {
                type: 'scatter', height: 230, toolbar: { show: false }, zoom: { enabled: false },
                animations: { enabled: false },
                events: {
                    dataPointMouseEnter: () => {
                        this.hovered = true;
                    },
                    dataPointMouseLeave: () => {
                        this.hovered = false;
                        this.update(rows());
                    },
                    dataPointSelection: (_event, _chart, { dataPointIndex }) => {
                        const group = this.groups[dataPointIndex];
                        if (group) {
                            select(group.keys);
                        }
                    }
                }
            },
            grid: { borderColor: '#eee', strokeDashArray: 3 },
            tooltip: {
                shared: false, intersect: true, followCursor: true,
                custom: ({ dataPointIndex }) => this.tooltip(this.groups[dataPointIndex])
            },
            ...this.options(rows())
        });
        this.chart.render();
        this.timer = setInterval(() => this.update(rows()), 1_000);
    }

    update(rows: Arrival[]) {
        if (this.hovered) {
            return;
        }
        this.chart.updateOptions(this.options(rows), false, false);
    }

    private tooltip(group: Snapshot) {
        const content = document.createElement('div');
        const title = document.createElement('div');
        title.className = 'apexcharts-tooltip-title';
        title.textContent = new Date(group.x).toLocaleTimeString();
        content.append(title);
        for (const [name, count] of group.events) {
            const row = document.createElement('div');
            row.className = 'events-tooltip-row';
            const value = document.createElement('strong');
            value.textContent = String(count);
            row.append(name + ': ', value);
            content.append(row);
        }
        return content;
    }

    private options(rows: Arrival[]) {
        const end = Math.floor(Date.now() / 1_000) * 1_000 + 1_000;
        const start = end - this.rangeSeconds * 1_000;
        const counts = new Map<number, Snapshot>();
        for (const row of rows) {
            if (row.arrival < start) {
                break;
            }
            const group = counts.get(row.arrival) ?? {
                x: row.arrival, y: 0, color: row.color, events: new Map<string, number>(), keys: new Set<string>()
            };
            group.keys.add(row.key);
            group.y++;
            group.events.set(row.name, (group.events.get(row.name) ?? 0) + 1);
            counts.set(group.x, group);
        }
        this.groups = [...counts.values()].reverse();
        const step = Math.ceil(Math.max(1, ...this.groups.map(group => group.y)) / 4);
        return {
            yaxis: { min: 0, max: step * 4, tickAmount: 4, decimalsInFloat: 0, title: { text: 'Events / second' } },
            series: [{ name: 'Events', data: this.groups.map(({ x, y }) => ({ x, y })) }],
            xaxis: { type: 'datetime', min: start, max: end, labels: { datetimeUTC: false, format: 'HH:mm:ss' }, tooltip: { enabled: false } },
            markers: {
                size: 6, strokeWidth: 1, discrete: this.groups.map((group, i) => ({
                    seriesIndex: 0, dataPointIndex: i, fillColor: group.color, strokeColor: '#fff', size: 6
                }))
            }
        };
    }

    dispose() {
        clearInterval(this.timer);
        this.chart?.destroy();
    }
}

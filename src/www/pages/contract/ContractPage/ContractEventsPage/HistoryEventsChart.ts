import type { EventSummary, EventSeries } from '../../../../../services/ContractEventSummary';

export interface EventBucket {
    signature: string;
    from: string;
    to: string;
    title: string;
}

export namespace HistoryEventsChart {
    export function duration(seconds: number) {
        for (const [unit, scale] of [['week', 604_800], ['day', 86_400], ['hour', 3_600], ['minute', 60]] as const) {
            if (seconds % scale === 0) {
                const count = seconds / scale;
                return count + ' ' + unit + (count === 1 ? '' : 's');
            }
        }
    }

    export function render(
        root: HTMLElement,
        data: EventSummary,
        selected: EventBucket,
        select: (bucket: EventBucket) => void,
        preselect: (signature: string) => void
    ) {
        const container = root.querySelector<HTMLElement>('.events-history-chart');
        const left = container.scrollLeft;
        const grid = document.createElement('div');
        grid.className = 'heat-grid';
        container.replaceChildren(grid);
        if (!data?.series.length) {
            return;
        }
        const size = data.series[0].counts.length;
        const width = Math.max(400, size * 5);
        grid.style.minWidth = (width + 148) + 'px';
        const tooltip = document.createElement('div');
        tooltip.className = 'heat-tip';
        tooltip.hidden = true;
        container.append(tooltip);
        const date = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
        const tick = new Intl.DateTimeFormat(undefined, data.interval >= 86_400
            ? { month: 'short', day: 'numeric' } : { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
        const counts = data.series.map(row => Math.max(...row.counts));
        const max = Math.max(...counts);
        const label = (row: EventSeries) => data.series.some(other => other !== row && other.event === row.event) ? row.signature : row.event;
        for (const row of [...data.series].sort((a, b) => a.signature.localeCompare(b.signature))) {
            const name = document.createElement('button');
            name.type = 'button';
            name.disabled = row.signature === '*';
            name.onclick = () => preselect(row.signature);
            name.className = 'heat-label';
            name.textContent = label(row);
            name.title = row.signature;
            const total = document.createElement('small');
            total.textContent = row.total.toLocaleString();
            name.append(total);
            const strip = document.createElement('div');
            strip.className = 'heat-strip';
            grid.append(name, strip);
            row.counts.forEach((value, i) => {
                if (!value) {
                    return;
                }
                const start = data.from + i * data.interval;
                const end = i === size - 1 ? data.to : start + data.interval - 0.001;
                const from = new Date(Math.round(start * 1_000));
                const to = new Date(Math.round(end * 1_000));
                const title = label(row) + ' · ' + date.format(from) + ' – ' + date.format(Math.min(data.to, start + data.interval) * 1_000);
                const bucket = { signature: row.signature, from: from.toISOString(), to: to.toISOString(), title };
                const button = document.createElement('button');
                button.type = 'button';
                button.className = 'heat-cell';
                button.style.gridColumn = String(i + 1);
                const level = Math.ceil(5 * Math.sqrt(value / max));
                button.dataset.level = String(level);
                button.setAttribute('aria-pressed', String(selected?.signature === bucket.signature && selected.from === bucket.from));
                const hint = title + ' · ' + value.toLocaleString() + (value === 1 ? ' event' : ' events');
                button.setAttribute('aria-label', hint);
                button.tabIndex = strip.childElementCount ? -1 : 0;
                button.onkeydown = e => {
                    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                        e.preventDefault();
                        const next = e.key === 'ArrowRight' ? button.nextElementSibling : button.previousElementSibling;
                        (next as HTMLElement)?.focus();
                    }
                };
                button.onfocus = button.onmouseenter = () => {
                    tooltip.textContent = hint;
                    tooltip.hidden = false;
                    const rect = button.getBoundingClientRect();
                    const x = Math.max(8, Math.min(rect.left - tooltip.offsetWidth / 2, innerWidth - tooltip.offsetWidth - 8));
                    tooltip.style.left = x + 'px';
                    tooltip.style.top = (rect.top > tooltip.offsetHeight + 10 ? rect.top - tooltip.offsetHeight - 6 : rect.bottom + 6) + 'px';
                };
                button.onblur = button.onmouseleave = () => { tooltip.hidden = true; };
                button.onclick = () => {
                    tooltip.hidden = true;
                    select(bucket);
                };
                strip.append(button);
            });
            strip.style.gridTemplateColumns = 'repeat(' + size + ', minmax(0, 1fr))';
        }
        const axis = document.createElement('div');
        axis.className = 'heat-axis';
        const ticks = Math.min(size, Math.floor(width / 125));
        for (let i = 0; i <= ticks; i++) {
            const node = document.createElement('span');
            node.textContent = tick.format((data.from + (data.to - data.from) * i / ticks) * 1_000);
            axis.append(node);
        }
        grid.append(axis);
        container.scrollLeft = left;
    }
}

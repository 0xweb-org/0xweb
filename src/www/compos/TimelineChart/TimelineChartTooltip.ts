import type { ContractTimelinePoint } from '../../clients/ContractsClient';

export interface TimelineTooltipField {
    name: string;
    type: string;
    value: string | null;
    color: string;
    display?: string;
}

export namespace TimelineChartTooltip {
    export function create(point: ContractTimelinePoint, fields: TimelineTooltipField[]): HTMLElement {
        const element = document.createElement('div');
        element.className = 'timeline-snapshot-tooltip';
        if (!point) {
            return element;
        }
        element.append(
            metadata('time', new Date(point.block.timestamp * 1_000).toLocaleString()),
            metadata('block', String(point.block.number ?? 'Unknown'))
        );
        for (const field of fields) {
            const label = document.createElement('strong');
            label.className = 'timeline-tooltip-label';
            const marker = document.createElement('span');
            marker.className = 'timeline-tooltip-marker';
            marker.style.backgroundColor = field.color;
            marker.setAttribute('aria-hidden', 'true');
            label.append(marker, document.createTextNode(field.name));
            const value = document.createElement('div');
            const syntax = field.value == null ? 'unavailable' : /^u?int\d*$/.test(field.type) ? 'number'
                : field.type === 'bool' ? 'boolean' : 'string';
            value.className = `timeline-snapshot-tooltip-value syntax-${syntax}`;
            if (field.type === 'address') {
                value.classList.add('timeline-tooltip-address');
            }
            value.textContent = field.value ?? 'Unavailable';
            element.append(label, value);
            if (field.display) {
                const scaled = document.createElement('div');
                scaled.className = 'timeline-scaled-value';
                scaled.textContent = field.display;
                value.before(scaled);
                value.textContent = `Raw: ${field.value}`;
            }
        }
        return element;
    }

    function metadata(kind: 'time' | 'block', text: string) {
        const row = document.createElement('div');
        row.className = 'timeline-tooltip-meta';
        row.setAttribute('aria-label', `${kind === 'time' ? 'Time' : 'Block'}: ${text}`);
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        for (const [name, value] of Object.entries({ viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.7', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' })) {
            svg.setAttribute(name, value);
        }
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', kind === 'time'
            ? 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M12 7v5l3 2'
            : 'M12 3 3 8v9l9 5 9-5V8z M3 8l9 5 9-5 M12 13v9');
        svg.append(path);
        row.append(svg, document.createTextNode(text));
        return row;
    }
}

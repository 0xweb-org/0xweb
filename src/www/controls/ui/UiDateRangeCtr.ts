import { $date } from '@dequanto/utils/$date';
import { UiDateRangeData } from './UiDateRangeData';

export class UiDateRangeCtr extends mask.Component {
    @mask.deco.attr({ default: '1d,7d,30d' })
    presets: string;

    private state = {
        from: '', to: '', duration: '', preset: '',
        options: [] as { value: string; label: string; ms: number }[]
    };
    scope = { dateRange: this.state };

    onRenderStart() {
        this.state.options = this.presets.split(',').map(x => x.trim()).filter(Boolean).map(value => {
            const ms = $date.parseTimespan(value);
            const label = value.replace(/^(\d+)d$/, '$1 days').replace(/^(\d+)months?$/, '$1 months')
                .replace(/^1 (day|month)s$/, '1 $1');
            return { value, ms, label };
        });
    }

    getValue() {
        return { from: this.state.from, to: this.state.to };
    }

    setValue(range: { from: string; to: string }) {
        this.state.from = range?.from ?? '';
        this.state.to = range?.to ?? '';
        this.updateDuration();
    }

    @mask.deco.slotPrivate()
    presetChanged() {
        const option = this.state.options.find(item => item.value === this.state.preset);
        const to = Date.parse(this.state.to);
        if (option && Number.isFinite(to)) {
            this.state.from = UiDateRangeData.format(new Date(to - option.ms));
        }
        this.changed();
    }

    @mask.deco.slotPrivate()
    fromChanged() {
        if (Date.parse(this.state.from) > Date.parse(this.state.to)) {
            this.state.to = UiDateRangeData.format(new Date(Date.parse(this.state.from) + $date.parseTimespan('1d')));
        }
        this.changed();
    }

    @mask.deco.slotPrivate()
    toChanged() {
        if (Date.parse(this.state.to) < Date.parse(this.state.from)) {
            this.state.from = UiDateRangeData.format(new Date(Date.parse(this.state.to) - $date.parseTimespan('1d')));
        }
        this.changed();
    }

    private changed() {
        this.updateDuration();
        this.emitOut('input', this.getValue());
    }

    private updateDuration() {
        const ms = Date.parse(this.state.to) - Date.parse(this.state.from);
        this.state.preset = this.state.options.find(option => option.ms === ms)?.value ?? '';
        this.state.duration = Number.isFinite(ms) && ms >= 0 ? ($date.formatTimespan(ms) || '0s') : '';
    }
}

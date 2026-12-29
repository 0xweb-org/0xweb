import { AnsiText } from './AnsiText';

export class UiAnsiTextCtr extends mask.Component {
    @mask.deco.attr({ default: '' })
    value: string;

    private host: HTMLElement;

    onRenderEnd(elements: HTMLElement[]) {
        this.host = elements[0];
        this.renderText();
    }

    onAttributeSet(key: string) {
        if (key === 'value' && this.host) {
            this.renderText();
        }
    }

    private renderText() {
        this.host.replaceChildren(AnsiText.render(this.value ?? ''));
    }
}

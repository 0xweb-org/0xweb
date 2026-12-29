export namespace AnsiText {
    const colors = ['black', 'red', 'green', 'yellow', 'blue', 'magenta', 'cyan', 'gray'];

    /** Render terminal SGR styling. Message content always remains literal text. */
    export function render(value: string): DocumentFragment {
        const fragment = document.createDocumentFragment();
        let bold = false;
        let color = '';
        let offset = 0;

        function append(text: string) {
            if (!text) {
                return;
            }
            if (!bold && !color) {
                fragment.append(text);
                return;
            }
            const span = document.createElement('span');
            if (bold) {
                span.classList.add('ansi-bold');
            }
            if (color) {
                span.classList.add('ansi-' + color);
            }
            span.textContent = text;
            fragment.append(span);
        }

        for (const match of value.matchAll(/\x1b\[([\d;]*)m/g)) {
            append(value.slice(offset, match.index));
            offset = match.index + match[0].length;
            const codes = match[1].split(';').map(Number);
            for (let i = 0; i < codes.length; i++) {
                const code = codes[i];
                if (code === 0) {
                    bold = false;
                    color = '';
                } else if (code === 1 || code === 22) {
                    bold = code === 1;
                } else if (code === 39) {
                    color = '';
                } else if (code >= 30 && code <= 37) {
                    color = colors[code - 30];
                } else if (code >= 90 && code <= 97) {
                    color = code === 90 ? 'gray' : colors[code - 90];
                } else if (code === 38 || code === 48) {
                    // Skip extended color parameters so RGB values cannot activate other styles.
                    i += codes[i + 1] === 2 ? 4 : 2;
                }
            }
        }
        append(value.slice(offset));
        return fragment;
    }
}

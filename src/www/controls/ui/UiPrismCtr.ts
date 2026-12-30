declare const Prism: {
    languages: Record<string, object>;
    highlight(content: string, grammar: object, language: string): string;
};

// Solidity's default grammar groups all primitive types under "builtin".
const abiGrammar = {
    number: /\bu?int\d*\b/,
    address: /\baddress\b/,
    boolean: /\bbool\b/,
    bytes: /\bbytes\d*\b/,
    string: /\bstring\b/,
    tuple: /\btuple\b/,
    keyword: /\b(?:function|event|error|returns|view|pure|payable|indexed|external|internal|memory|storage|calldata)\b/,
    function: /[\w$]+(?=\s*\()/,
    punctuation: /[(),\[\]]/
};

export class UiPrismCtr extends mask.Component {
    @mask.deco.attr({ default: '' })
    content: string;

    @mask.deco.attr({ default: 'solidity' })
    language: string;

    private code: HTMLElement;

    onRenderEnd(elements: HTMLElement[]) {
        this.code = elements[0].querySelector('code');
        this.highlight();
    }

    onAttributeSet(key: string) {
        if (this.code && (key === 'content' || key === 'language')) {
            this.highlight();
        }
    }

    private highlight() {
        // Mask forwards attributes to the host element for "as" components.
        this.code.parentElement!.removeAttribute('content');
        const content = this.content ?? '';
        const grammar = this.language === 'solidity-abi' ? abiGrammar : Prism.languages[this.language];
        if (!grammar) {
            this.code.textContent = content;
            return;
        }
        this.code.innerHTML = Prism.highlight(content, grammar, this.language);
    }
}

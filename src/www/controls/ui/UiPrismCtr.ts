declare const Prism: {
    languages: Record<string, Record<string, unknown>>;
    highlight(content: string, grammar: object, language: string): string;
};

const solidityTypes = {
    number: /\bu?int\d*\b/,
    address: /\baddress\b/,
    boolean: /\bbool\b/,
    bytes: /\b(?:byte|bytes\d*)\b/,
    string: /\bstring\b/,
    tuple: /\btuple\b/,
};

const abiGrammar = {
    ...solidityTypes,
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
        let grammar = this.language === 'solidity-abi' ? abiGrammar : Prism.languages[this.language];
        if (!grammar) {
            this.code.textContent = content;
            return;
        }
        if (grammar === Prism.languages.solidity && grammar.builtin) {
            // Refine only Prism's builtin tokens, leaving comments and literals intact.
            grammar = { ...grammar, builtin: { pattern: grammar.builtin, inside: solidityTypes } };
        }
        this.code.innerHTML = Prism.highlight(content, grammar, this.language);
    }
}

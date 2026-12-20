const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const exportsObject = {};
const source = ts.transpileModule(fs.readFileSync('src/www/controls/ui/UiNumberLabelCtr.ts', 'utf8'), {
    compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS, experimentalDecorators: true }
}).outputText;
vm.runInNewContext(source, {
    exports: exportsObject,
    mask: { deco: { attr: () => () => {} } },
    require(name) {
        if (name.endsWith('/$fmt')) {
            return { $fmt: { humanize: n => `human(${n})`, price: n => `$${n}` } };
        }
        if (name.endsWith('/$bigint')) {
            return { $bigint: { toEther: (n, decimals) => Number(n) / 10 ** decimals } };
        }
        throw new Error(name);
    }
});
const label = new exportsObject.UiNumberLabelCtr();
for (const [value, type, decimals, display, title] of [
    [12345.6789, '', 18, 'human(12345.6789)', '12345.6789'],
    [12.3456, '$', 18, '$12.3456', '12.3456'],
    [2000000000n, 'gwei', 6, 'human(2) gwei', '2'],
    [1500000000000000000n, 'eth', 6, 'human(1.5) eth', '1.5'],
    [1500000000000000000n, '', 18, 'human(1.5) × 10¹⁸', '1.5'],
    [1234567n, '', 6, 'human(1.234567) × 10⁶', '1.234567'],
    [1234567n, '$', 6, '$1.234567', '1.234567'],
    [2.5, 'gwei', 18, 'human(2.5) gwei', '2.5'],
    [0, '$', 18, '$0', '0'],
    [-2000000000n, 'gwei', 18, 'human(-2) gwei', '-2'],
    [null, '', 18, '—', ''],
    [undefined, 'gwei', 18, '—', ''],
    [null, '$', 18, '—', '']
]) {
    assert.equal(label.format(value, type, decimals), display);
    assert.equal(label.getTitle(value, type, decimals), title);
}
console.log('UiNumberLabel: formatting dispatch, scaling, suffixes and tooltip values passed');

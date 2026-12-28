const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');

function load(file) {
    const source = fs.readFileSync(file, 'utf8');
    const output = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
    const exports = {};
    new Function('exports', output)(exports);
    return exports;
}

const { AiContextData } = load('src/www/services/AiContextData.ts');
const { DevBookTxTracesData } = load('src/www/pages/devbook/DevBookTxTracesData.ts');
const source = JSON.stringify({ type: 'transaction', id: 'test', data: DevBookTxTracesData.result.call });
const output = AiContextData.compact(source);
const compact = JSON.parse(output);
assert.ok(output.length < source.length * 0.7, 'at least 30% context reduction');
const originalCalls = [];
function walk(call, path = '1', parent = null) {
    originalCalls.push({ call, path, parent });
    call.calls.forEach((child, index) => walk(child, `${path}.${index + 1}`, path));
}
walk(JSON.parse(source).data);
function decode(value) {
    if (value?.addressRef) {
        return compact.addresses[value.addressRef];
    }
    if (Array.isArray(value)) {
        return value.map(decode);
    }
    if (value != null && typeof value === 'object') {
        return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, decode(item)]));
    }
    return value;
}
assert.equal(compact.calls.length, originalCalls.length);
for (const [index, { call, path, parent }] of originalCalls.entries()) {
    const row = compact.calls[index];
    assert.equal(row.path, path);
    assert.equal(row.parent, parent);
    for (const key of Object.keys(call).filter(key => !['calls', 'abi', 'input'].includes(key))) {
        assert.deepEqual(decode(row[key]), call[key], `preserved ${path}.${key}`);
    }
    if (call.abi) {
        assert.deepEqual(compact.abis[row.abiRef], JSON.parse(JSON.stringify(call.abi, (key, value) => key === 'internalType' ? undefined : value)));
    }
}
const unknown = JSON.parse(source);
unknown.data.calls.push({ type: 'CALL', to: unknown.data.to, gasUsed: null, failed: true, abi: null, args: null, input: '0x12345678' + 'ab'.repeat(500), return: '0xdead', calls: [] });
const unknownOutput = JSON.parse(AiContextData.compact(JSON.stringify(unknown)));
assert.equal(unknownOutput.calls.at(-1).input, unknown.data.calls.at(-1).input);
assert.equal(unknownOutput.calls.at(-1).gasUsed, null);
const receipt = { type: 'receipt', id: 'r', data: { logs: [1, 2] }, suggestedQuestions: ['UI only'] };
assert.deepEqual(JSON.parse(AiContextData.compact(JSON.stringify(receipt))), { type: 'receipt', id: 'r', data: receipt.data });
assert.equal(JSON.stringify(DevBookTxTracesData.result.call), JSON.stringify(JSON.parse(source).data), 'input unchanged');
const contract = { type: 'contract', id: 'Vault', data: {
    address: '0x123', selectedFile: 'Vault.sol', files: [
        { path: 'Base.sol', content: 'contract Base {}' },
        { path: 'Vault.sol', content: 'contract Vault is Base {}' }
    ]
} };
const small = AiContextData.prepare(JSON.stringify(contract));
assert.deepEqual(JSON.parse(small.initial), contract);
assert.equal(small.prompt('Explain'), 'Explain');
contract.data.files[0].content += ' '.repeat(60_000) + 'function redeem() external {}';
const large = AiContextData.prepare(JSON.stringify(contract));
assert.ok(large.initial.length < 6_000 && large.initial.includes('contract Vault'));
assert.equal(JSON.parse(large.initial).partial, true);
const question = large.prompt('How does redeem() work?');
assert.ok(question.length < 8_000 && question.includes('function redeem() external'));
console.log(`Context: ${source.length} -> ${output.length} characters (${Math.round((1 - output.length / source.length) * 100)}% smaller); ${compact.calls.length} calls preserved.`);

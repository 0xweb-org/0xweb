const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

(async () => {
    const calls = [];
    let estimate = async () => ({ gas: '50000' });
    let get = async url => ({ price: url.includes('/gas/') ? '2000000000' : 3000 });
    const wallet = { connected: {}, wallet: { factory: {} } };
    class HttpClient {
        post(request) { calls.push(request); return estimate(); }
        get(url) { return get(url); }
    }
    const exports = {};
    const source = ts.transpileModule(fs.readFileSync('src/www/pages/intent/IntentPageCtr.ts', 'utf8'), {
        compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS, experimentalDecorators: true }
    }).outputText;
    vm.runInNewContext(source, {
        exports, AbortController,
        mask: { deco: { refCompo: () => () => {}, slotPrivate: () => () => {} } },
        require: function load(name) {
            if (name === 'a-di') { return { default: { resolve: () => wallet } }; }
            if (name.endsWith('/HttpClient')) { return { HttpClient }; }
            if (name.endsWith('/GasClient')) {
                const gasExports = {};
                const gasSource = ts.transpileModule(fs.readFileSync('src/www/clients/GasClient.ts', 'utf8'), {
                    compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS }
                }).outputText;
                vm.runInNewContext(gasSource, { exports: gasExports, require: load });
                return gasExports;
            }
            if (name.endsWith('/IntentsClient')) { return { IntentsClient: class {} }; }
            if (name.endsWith('/$config')) { return { $config: { getWeb3Options: () => ({ platform: 'eth' }) } }; }
            if (name.endsWith('/$bigint')) { return { $bigint: { toEther: (x, decimals) => Number(x) / 10 ** decimals } }; }
            return {};
        }
    });
    const page = new exports.IntentPageCtr();
    page.model.intent = { tx: { chainId: 1, from: 'expected', to: 'target' } };
    page.model.calldata = '0x1234';
    await page.checkGas();
    assert.equal(calls.at(-1).body.from, 'expected');
    assert.equal(calls.at(-1).body.data, '0x1234');
    assert.equal(page.model.gasEstimate, 50000);
    assert.equal(page.model.gasPrice, 2000000000n);
    assert.equal(page.model.ethPrice, 3000);
    assert.equal(page.model.gasUsd, 0.3);
    page.model.wallet = 'different';
    estimate = async () => { throw new Error('execution reverted'); };
    await page.checkGas();
    assert.equal(calls.at(-1).body.from, 'different');
    assert.equal(page.model.gasError, 'execution reverted');
    assert.equal(page.model.gasEstimate, null);
    assert.equal(page.model.gasUsd, null);
    assert.equal(page.model.gasBusy, false);
    let resolveOld;
    estimate = () => new Promise(resolve => { resolveOld = resolve; });
    const old = page.checkGas();
    estimate = async () => ({ gas: '60000' });
    await page.checkGas();
    resolveOld({ gas: '1' });
    await old;
    assert.equal(page.model.gasEstimate, 60000);
    get = async url => {
        if (url.includes('/gas/')) { throw 'RPC unavailable'; }
        return { error: { message: 'Price provider unavailable' } };
    };
    const quote = await page.gasClient.getQuote({ chainId: 1, from: 'sender', to: 'target', data: '0x' });
    assert.equal(quote.estimate.gas, '60000');
    assert.equal(quote.estimateError, null);
    assert.equal(quote.gasPrice, null);
    assert.equal(quote.gasPriceError.message, 'RPC unavailable');
    assert.equal(quote.ethPrice, null);
    assert.equal(quote.ethPriceError.message, 'Price provider unavailable');
    await page.checkGas();
    assert.equal(page.model.gasPriceError, 'RPC unavailable');
    assert.equal(page.model.ethPriceError, 'Price provider unavailable');
    assert.equal(page.model.gasUsd, null);
    get = async () => ({ price: NaN });
    const invalid = await page.gasClient.getQuote({ chainId: 1, from: 'sender', to: 'target', data: '0x' });
    assert.equal(invalid.ethPriceError.message, 'ETH price unavailable');
    page.abort.abort();
    const count = calls.length;
    await page.checkGas();
    assert.equal(calls.length, count);
    console.log('Intent gas checks: sender selection, API results, errors, stale responses, disposal passed');
})().catch(error => { console.error(error); process.exitCode = 1; });

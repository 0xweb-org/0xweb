const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
(async () => {
    let response = { success: true, receipt: { status: 1, logs: [{ address: 'target', topics: [], data: '0x' }] } };
    let request;
    const exports = {};
    function load(name) {
        if (name.endsWith('/SimulationClient')) {
            const clientExports = {};
            vm.runInNewContext(compile('src/www/clients/SimulationClient.ts'), { exports: clientExports, require: load });
            return clientExports;
        }
        if (name.endsWith('/$config')) {
            return { $config: { getWeb3Options: () => ({ platform: 'eth' }) } };
        }
        if (name.endsWith('/HttpClient')) {
            return { HttpClient: class { async post(input) { request = input; if (response instanceof Error) { throw response; } return response; } } };
        }
        throw new Error(name);
    }
    function compile(path) {
        return ts.transpileModule(fs.readFileSync(path, 'utf8'), { compilerOptions: {
            target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS, experimentalDecorators: true
        } }).outputText;
    }
    vm.runInNewContext(compile('src/www/compos/TxSimulation/TxSimulationCtr.ts'), {
        exports, require: load, AbortController,
        mask: { deco: { attr: () => () => {}, slotPrivate: () => () => {} } }
    });
    const component = new exports.TxSimulationCtr();
    component.tx = { chainId: 1, from: 'sender', to: 'target', input: '0x1234', value: '12' };
    const simulated = response;
    let finishSimulation;
    response = new Promise(resolve => { finishSimulation = resolve; });
    const pending = component.simulate();
    assert.equal(component.model.busy, true);
    assert.equal(component.model.status, 'Loading simulation data...');
    assert.equal(component.model.receipt, null);
    finishSimulation(simulated);
    await pending;
    response = simulated;
    assert.equal(component.model.busy, false);
    assert.equal(request.url, '/hardhat/simulate');
    assert.deepEqual(JSON.parse(JSON.stringify(request.body)), { chain: 'eth', from: 'sender', to: 'target', data: '0x1234', value: '12', raw: true });
    assert.equal(component.model.status, 'Simulation succeeded');
    assert.equal(component.model.receipt, response.receipt);
    response = { success: false, error: 'execution reverted', logs: [] };
    await component.simulate();
    assert.equal(component.model.error, 'execution reverted');
    assert.equal(component.model.receipt, null);
    response = new Error('HTTP unavailable');
    await component.simulate();
    assert.equal(component.model.error, 'HTTP unavailable');
    assert.equal(component.model.busy, false);
    component.dispose();
    response = { success: true };
    await component.simulate();
    assert.equal(component.model.error, 'HTTP unavailable');
    console.log('TxSimulation client and controller checks passed');
})().catch(error => { console.error(error); process.exitCode = 1; });

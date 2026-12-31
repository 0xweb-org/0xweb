const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

(async () => {
    const cache = new Map();
    const events = [];
    const config = { public: true, web3: { eth: { chainId: 1 } } };
    const exports = {};
    const source = ts.transpileModule(fs.readFileSync('src/www/services/WebConfigService.ts', 'utf8'), {
        compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS }
    }).outputText;
    vm.runInNewContext(source, {
        exports,
        localStorage: {
            getItem: key => cache.get(key) ?? null,
            setItem: (key, value) => { events.push('store'); cache.set(key, value); }
        },
        require: name => {
            if (name === '@dequanto/config/Config') {
                return { Config: { fetch: async () => {
                    assert.deepEqual(JSON.parse(cache.get('0xweb/config')), config);
                    events.push('Config.fetch');
                } } };
            }
            if (name === '../clients/HttpClient') {
                return { HttpClient: class {} };
            }
            throw new Error('Unexpected import: ' + name);
        }
    });
    const service = new exports.WebConfigService({ get: async url => {
        assert.equal(url, '/config');
        events.push('request');
        return config;
    } });
    await service.load();
    assert.deepEqual(events, ['request', 'store', 'Config.fetch']);
    events.length = 0;
    await service.load();
    assert.deepEqual(events, ['Config.fetch']);
    assert.equal(exports.WebConfigService.isPublic, true);
    cache.set('0xweb/config', JSON.stringify({ web3: {} }));
    events.length = 0;
    await service.load();
    assert.deepEqual(events, ['request', 'store', 'Config.fetch']);
    config.public = false;
    cache.set('0xweb/config', JSON.stringify(config));
    await service.load();
    assert.equal(exports.WebConfigService.isPublic, false);
    cache.clear();
    events.length = 0;
    const failure = new exports.WebConfigService({ get: async () => { throw new Error('Unavailable'); } });
    await assert.rejects(failure.load(), /Unavailable/);
    assert.equal(cache.size, 0);
    assert.deepEqual(events, []);
    console.log('WebConfigService: cache miss, cache hit, initialization order, and failure checks passed');
})().catch(error => { console.error(error); process.exitCode = 1; });

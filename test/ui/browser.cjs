const fs = require('node:fs/promises');
const path = require('node:path');
const assert = require('node:assert/strict');
const { setTimeout: delay } = require('node:timers/promises');

class Cdp {
    constructor(url) {
        this.socket = new WebSocket(url);
        this.pending = new Map();
        this.id = 0;
        this.ready = new Promise((resolve, reject) => {
            this.socket.addEventListener('open', resolve, { once: true });
            this.socket.addEventListener('error', () => reject(new Error('Chrome WebSocket failed')), { once: true });
        });
        this.socket.addEventListener('message', event => {
            const message = JSON.parse(event.data);
            if (message.id) {
                const pending = this.pending.get(message.id);
                if (pending) {
                    this.pending.delete(message.id);
                    clearTimeout(pending.timer);
                    if (message.error) {
                        pending.reject(new Error(message.error.message));
                    } else {
                        pending.resolve(message.result);
                    }
                }
            } else {
                this.onEvent?.(message);
            }
        });
        this.socket.addEventListener('close', () => {
            for (const pending of this.pending.values()) {
                clearTimeout(pending.timer);
                pending.reject(new Error('Chrome disconnected'));
            }
            this.pending.clear();
        });
    }
    async send(method, params = {}) {
        await this.ready;
        return new Promise((resolve, reject) => {
            const id = ++this.id;
            const timer = setTimeout(() => {
                this.pending.delete(id);
                reject(new Error(`CDP timeout: ${method}`));
            }, 15_000);
            this.pending.set(id, { resolve, reject, timer });
            this.socket.send(JSON.stringify({ id, method, params }));
        });
    }
    close() {
        this.socket.close();
    }
}

async function run(name) {
    const baseUrl = process.env.UI_BASE_URL;
    const chromeUrl = process.env.UI_CHROME_URL;
    const artifacts = process.env.UI_ARTIFACTS;
    assert.ok(baseUrl && chromeUrl && artifacts, 'Run via npm run test:ui');
    const target = await (await fetch(`${chromeUrl}/json/new?about:blank`, { method: 'PUT' })).json();
    const cdp = new Cdp(target.webSocketDebuggerUrl);
    const send = cdp.send.bind(cdp);
    const errors = [];
    let checks = 0;
    cdp.onEvent = message => {
        const p = message.params;
        if (message.method === 'Runtime.exceptionThrown') {
            errors.push(p.exceptionDetails.exception?.description ?? p.exceptionDetails.text);
        } else if (message.method === 'Runtime.consoleAPICalled' && p.type === 'error') {
            errors.push(p.args.map(x => x.value ?? x.description).join(' '));
        } else if (message.method === 'Network.responseReceived' && p.response.status >= 400) {
            errors.push(`${p.response.status} ${p.response.url}`);
        }
    };
    const evaluate = async expression => {
        const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
        if (result.exceptionDetails) {
            throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
        }
        return result.result.value;
    };
    const check = (condition, label) => {
        assert.ok(condition, label);
        checks++;
    };
    const ready = async () => {
        for (let i = 0; i < 150; i++) {
            if (await evaluate("!!document.querySelector('.page h1') && !!document.querySelector('.connect-button > button')")) {
                return;
            }
            await delay(200);
        }
        throw new Error(`Page did not render: ${JSON.stringify(errors)}`);
    };
    const screenshot = async label => {
        const { data } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
        await fs.writeFile(path.join(artifacts, `${name}-${label}.png`), Buffer.from(data, 'base64'));
    };
    try {
        await send('Page.enable');
        await send('Network.enable');
        await send('Network.setCacheDisabled', { cacheDisabled: true });
        // Each suite starts with empty browser storage. API access is mocked; unexpected calls fail.
        await send('Page.addScriptToEvaluateOnNewDocument', { source: `
            if (!sessionStorage.getItem('ui:preserveStorage')) {
                localStorage.clear();
            }
            const originalTestFetch = window.fetch.bind(window);
            window.fetch = (input, options) => {
                const url = new URL(typeof input === 'string' ? input : input.url, location.href);
                if (url.pathname === '/api/config') {
                    return Promise.resolve(new Response(JSON.stringify({
                        web3: { eth: { chainId: 1 }, bsc: { chainId: 56 } },
                        blockchainExplorer: { eth: { url: 'https://etherscan.io' }, bsc: { url: 'https://bscscan.com' } }
                    }), {status:200}));
                }
                if (url.pathname === '/api/c/list') {
                    return Promise.resolve(new Response('[]', {status:200}));
                }
                if (url.pathname.startsWith('/api/')) {
                    throw new Error('Unmocked test API request: ' + url.pathname);
                }
                return originalTestFetch(input, options);
            };
        ` });
        await require(`./suites/${name}.cjs`)({ send, evaluate, check, delay, ready, errors, baseUrl, screenshot });
        check(errors.length === 0, `Browser errors: ${JSON.stringify(errors)}`);
        console.log(`${name}: ${checks} checks passed`);
    } catch (error) {
        await screenshot('failure').catch(() => {});
        await fs.writeFile(path.join(artifacts, `${name}-failure.json`), JSON.stringify({ message: error.stack, errors }, null, 2));
        throw error;
    } finally {
        cdp.close();
        await fetch(`${chromeUrl}/json/close/${target.id}`).catch(() => {});
    }
}
run(process.argv[2]).catch(error => {
    console.error(error);
    process.exitCode = 1;
});

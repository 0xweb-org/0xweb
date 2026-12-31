const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const net = require('node:net');
const { spawn } = require('node:child_process');
const { setTimeout: delay } = require('node:timers/promises');

const root = path.resolve(__dirname, '../..');
const suites = ['accounts', 'devbook', 'loading', 'spinner', 'form-fields', 'wallet', 'intent', 'intent-icons', 'intents-list', 'tx-receipt', 'tx-traces', 'tx-traces-layout', 'ai-assistant', 'panels'];
suites.push('home', 'public');
suites.push('contracts', 'contract');
suites.push('contract-events');
suites.push('contract-writer');
suites.push('intent-templates');
suites.push('block-picker');
suites.push('timeseries');
const requested = process.argv.slice(2);
const testTimeout = Number(process.env.UI_TEST_TIMEOUT_MS ?? 90_000);
const owned = new Set();
const abort = new AbortController();
let artifacts, profile;
for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => abort.abort(new Error(`Interrupted (${signal})`)));
}

async function findChrome() {
    const candidates = process.env.CHROME_PATH ? [process.env.CHROME_PATH] : [
        ...[process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA]
            .filter(Boolean).map(base => path.join(base, 'Google/Chrome/Application/chrome.exe')),
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser'
    ];
    for (const candidate of candidates) {
        try {
            await fs.access(candidate);
            return candidate;
        } catch {}
    }
    throw new Error('Chrome not found. Set CHROME_PATH to your Chrome or Chromium executable.');
}
async function freePort() {
    const probe = net.createServer();
    await new Promise((resolve, reject) => {
        probe.once('error', reject);
        probe.listen(0, '127.0.0.1', resolve);
    });
    const port = probe.address().port;
    await new Promise(resolve => probe.close(resolve));
    return port;
}
function start(command, args, label, env = {}) {
    const child = spawn(command, args, { cwd: root, windowsHide: true, env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'] });
    owned.add(child);
    let output = '';
    child.stdout.on('data', data => { output += data; });
    child.stderr.on('data', data => { output += data; });
    child.done = new Promise(resolve => {
        child.once('error', error => resolve({ code: 1, output: output + error.stack }));
        child.once('close', code => resolve({ code, output }));
    });
    child.label = label;
    return child;
}
async function stop(child) {
    if (!child.pid || child.exitCode !== null || child.signalCode !== null) {
        return;
    }
    if (process.platform === 'win32') {
        await new Promise(resolve => {
            const killer = spawn('taskkill', ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' });
            killer.once('error', resolve);
            killer.once('close', resolve);
        });
    } else {
        child.kill('SIGTERM');
        await Promise.race([child.done, delay(2_000)]);
        if (child.exitCode === null && child.signalCode === null) {
            child.kill('SIGKILL');
        }
    }
    await Promise.race([child.done, delay(5_000)]);
}
async function waitReady(child, probe, label) {
    for (let i = 0; i < 180; i++) {
        abort.signal.throwIfAborted();
        if (child.exitCode !== null || child.signalCode !== null || !child.pid) {
            throw new Error(`${label} exited before readiness; see ${child.label}.log`);
        }
        try {
            const value = await probe();
            if (value) {
                return value;
            }
        } catch {}
        await delay(500, undefined, { signal: abort.signal });
    }
    throw new Error(`${label} startup timed out`);
}
async function runCheck(label, args, env) {
    const child = start(process.execPath, args, label, env);
    let timer;
    let onAbort;
    try {
        const result = await Promise.race([
            child.done,
            new Promise((_, reject) => {
                timer = setTimeout(() => reject(new Error(`${label} timed out after ${testTimeout} ms`)), testTimeout);
                onAbort = () => reject(abort.signal.reason);
                abort.signal.addEventListener('abort', onAbort, { once: true });
            })
        ]);
        console.log(`${result.code === 0 ? 'PASS' : 'FAIL'} ${label}`);
        if (result.code !== 0) {
            console.error(result.output);
        } else {
            console.log(result.output.trim());
        }
        return result.code === 0;
    } catch (error) {
        console.error(`FAIL ${label}: ${error.message}`);
        return false;
    } finally {
        clearTimeout(timer);
        abort.signal.removeEventListener('abort', onAbort);
        await stop(child);
        const result = await child.done;
        await fs.writeFile(path.join(artifacts, `${label}.log`), result.output);
    }
}
async function main() {
    if (requested.some(name => !suites.includes(name))) {
        throw new Error(`Unknown suite. Choose from: ${suites.join(', ')}`);
    }
    if (typeof WebSocket === 'undefined') {
        throw new Error('UI tests require Node.js 22 or newer (built-in WebSocket).');
    }
    if (!Number.isFinite(testTimeout) || testTimeout < 1_000) {
        throw new Error('UI_TEST_TIMEOUT_MS must be at least 1000.');
    }
    const chrome = await findChrome();
    artifacts = path.join(root, 'artifacts/ui', new Date().toISOString().replaceAll(':', '-') + '-' + process.pid);
    await fs.mkdir(artifacts, { recursive: true });
    console.log(`Artifacts: ${artifacts}`);
    profile = await fs.mkdtemp(path.join(os.tmpdir(), '0xweb-ui-'));
    const port = await freePort();
    const baseUrl = `http://127.0.0.1:${port}`;
    const server = start(process.execPath, ['node_modules/atma/index.js', 'run', 'index-dev.ts', 'server', 'start', '--dev', '--port', String(port)], 'server');
    await waitReady(server, async () => (await fetch(`${baseUrl}/devbook`, { signal: AbortSignal.timeout(1_000) })).ok, 'Dev server');
    const browser = start(chrome, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--remote-debugging-address=127.0.0.1', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], 'chrome');
    const chromePort = await waitReady(browser, async () => {
        const contents = await fs.readFile(path.join(profile, 'DevToolsActivePort'), 'utf8');
        const debugPort = Number(contents.split('\n')[0]);
        return (await fetch(`http://127.0.0.1:${debugPort}/json/version`, { signal: AbortSignal.timeout(1_000) })).ok && debugPort;
    }, 'Chrome');
    await fs.writeFile(path.join(artifacts, 'processes.json'), JSON.stringify({ server: server.pid, chrome: browser.pid, port, chromePort, profile }, null, 2));
    const env = { UI_BASE_URL: baseUrl, UI_CHROME_URL: `http://127.0.0.1:${chromePort}`, UI_ARTIFACTS: artifacts };
    let failures = 0;
    for (const name of requested.length ? requested : suites) {
        abort.signal.throwIfAborted();
        if (!await runCheck(name, ['test/ui/browser.cjs', name], env)) {
            failures++;
        }
    }
    if (!requested.length) {
        for (const [label, args] of [['clients', ['test/ui/clients.cjs']], ['submission', ['--test', 'test/www/intent-submission.spec.cjs']]]) {
            abort.signal.throwIfAborted();
            if (!await runCheck(label, args, env)) {
                failures++;
            }
        }
    }
    console.log(failures ? `${failures} suite(s) failed. See artifacts above.` : 'All UI checks passed.');
    process.exitCode = failures ? 1 : 0;
}
main().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
}).finally(async () => {
    for (const child of [...owned].reverse()) {
        await stop(child);
        const result = await child.done;
        if (artifacts) {
            await fs.writeFile(path.join(artifacts, `${child.label}.log`), result.output);
        }
    }
    if (profile) {
        const relative = path.relative(os.tmpdir(), profile);
        if (relative.startsWith('0xweb-ui-') && !relative.includes(path.sep)) {
            await fs.rm(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
        }
    }
    console.log('Test processes stopped; temporary Chrome profile removed.');
}).catch(error => {
    console.error('Cleanup failed:', error.message);
    process.exitCode = 1;
});

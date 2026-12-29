module.exports = async ({ send, evaluate, check, delay, ready, baseUrl }) => {
    await send('Runtime.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false });
    await send('Page.addScriptToEvaluateOnNewDocument', { source: `
        const original = window.fetch;
        window.iconIntent = { key: 'demo', tx: { from: '0x1111111111111111111111111111111111111111', chainId: '0x1', data: '0x' } };
        window.fetch = (url, options) => url === '/api/intent/demo/view'
            ? Promise.resolve(new Response(JSON.stringify(window.iconIntent))) : original(url, options);
    ` });
    await send('Page.navigate', { url: `${baseUrl}/intent/demo` });
    await ready();
    for (let i = 0; i < 100; i++) {
        if (await evaluate("document.querySelectorAll('.intent-checks .intent-check-icon').length === 3")) {
            break;
        }
        await delay(100);
    }
    const centered = async label => {
        const icons = await evaluate(`Array.from(document.querySelectorAll('.intent-checks .intent-check-icon')).map(el => {
            const visible = Array.from(el.querySelectorAll('svg')).filter(svg => svg.getClientRects().length > 0);
            const circle = el.getBoundingClientRect();
            const icon = visible[0]?.getBoundingClientRect();
            return { count: visible.length, dx: icon ? circle.x + circle.width / 2 - icon.x - icon.width / 2 : null,
                dy: icon ? circle.y + circle.height / 2 - icon.y - icon.height / 2 : null };
        })`);
        check(icons.length === 3 && icons.every(x => x.count === 1 && Math.abs(x.dx) < 1 && Math.abs(x.dy) < 1), `${label}: ${JSON.stringify(icons)}`);
    };
    await centered('Disconnected icons centered');
    await evaluate(`window.intentCtr = mask.Compo.find(window.app, 'IntentPage');
        window.intentCtr.service.connected = {account:window.iconIntent.tx.from, provider:{request:async({method})=>method==='eth_accounts'?[window.iconIntent.tx.from]:'0x1'}};
        window.intentCtr.service.emit('connected', window.intentCtr.service.connected); void 0;`);
    await delay(100);
    await centered('Connected icons centered');
    await evaluate("window.intentCtr.service.connected.provider.request=async({method})=>method==='eth_accounts'?[window.iconIntent.tx.from]:'0x2'; window.intentCtr.checkWallet()");
    await centered('Network warning centered');
};

module.exports = async ({ send, evaluate, check, delay, errors, baseUrl, screenshot, ready }) => {
    await send('Runtime.enable');
    await send('Page.addScriptToEvaluateOnNewDocument', { source: `
        const arc = CanvasRenderingContext2D.prototype.arc;
        window.starDraws = 0;
        CanvasRenderingContext2D.prototype.arc = function (...args) {
            if (this.canvas.matches('.space-bg-canvas')) {
                window.starDraws++;
            }
            return arc.apply(this, args);
        };
        Object.defineProperty(navigator, 'clipboard', { value: {
            writeText: async text => { window.copied = text; }
        } });
    ` });
    const resize = (width, height) => send('Emulation.setDeviceMetricsOverride', {
        width, height, deviceScaleFactor: 1, mobile: width < 760
    });
    const waitFor = async expression => {
        for (let i = 0; i < 80; i++) {
            if (await evaluate(expression)) {
                return;
            }
            await delay(200);
        }
        throw new Error(expression + ' ' + JSON.stringify(errors));
    };
    await resize(1440, 980);
    await send('Page.navigate', { url: baseUrl + '/' });
    await waitFor("window.starDraws > 0 && !!document.querySelector('.hero-wrapper.in-view')");
    check(await evaluate("!document.querySelector('.topbar') && document.querySelector('.home-brand img').naturalWidth > 0"), 'standalone header with logo');
    await delay(400);
    const draws = await evaluate('window.starDraws');
    await delay(750);
    check(await evaluate('window.starDraws') === draws, 'star canvases stay idle between resizes');
    check(await evaluate("!document.querySelector('.cta-banner.in-view')"), 'offscreen banner is paused');
    await evaluate("document.querySelector('.app-window').scrollIntoView()");
    await waitFor("!document.querySelector('.hero-wrapper.in-view') && !!document.querySelector('.app-window.is-visible')");
    for (const tab of ['events', 'storage', 'simulation', 'intents', 'functions']) {
        await evaluate(`document.querySelector('[data-tab="${tab}"]').click()`);
        check(await evaluate(`document.querySelector('.workspace-panel.is-active').dataset.panel === '${tab}'`), tab);
    }
    await evaluate("document.querySelector('[data-fn=decimals]').click()");
    check(await evaluate("document.querySelector('#wsReturnVal').textContent === '6'"), 'example function');
    await evaluate("document.querySelector('[data-dev=rest]').click(); document.querySelector('#devCopyBtn').click()");
    check(await evaluate("window.copied.startsWith('GET /api/c/read/')"), 'copy selected example');
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await resize(390, 844);
    await evaluate('window.scrollTo(0,0)');
    await delay(500);
    check(await evaluate("document.documentElement.scrollWidth <= innerWidth && !document.querySelector('.in-view')"), 'mobile reduced motion');
    check(await evaluate("getComputedStyle(document.querySelector('.rocket-flame-outer')).animationName === 'none'"), 'reduced motion stops the flames');
    await screenshot('mobile');
    await evaluate("document.querySelector('.site-header a[href=\"/contracts\"]').click()");
    await waitFor("location.pathname === '/contracts'");
    await ready();
    check(await evaluate("location.pathname === '/contracts' && !document.querySelector('.page-home')"), 'Launch App opens the workspace');
};

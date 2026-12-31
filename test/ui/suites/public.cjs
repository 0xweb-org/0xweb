module.exports = async ({ send, ready, evaluate, baseUrl, check, delay }) => {
    await send('Page.addScriptToEvaluateOnNewDocument', { source: `
        const original = window.fetch;
        window.intentRequests = 0;
        window.configRequests = 0;
        window.fetch = (url, opts) => {
            if (url === '/api/config') {
                window.configRequests++;
                return Promise.resolve(Response.json({ public: true, web3: { eth: { chainId: 1 } } }));
            }
            if (url === '/api/intents/list') {
                window.intentRequests++;
                return Promise.resolve(Response.json([]));
            }
            return original(url, opts);
        };
        localStorage.setItem('0xweb/intents', JSON.stringify({
            pending: [{ key: 'local-example', type: 'tx', tx: { chainId: 1, to: '0x' + '1'.repeat(40) } }],
            results: []
        }));
    ` });
    await send('Page.navigate', { url: baseUrl + '/intents' });
    await ready();
    await delay(150);
    check(await evaluate("!!document.querySelector('.public-notice button')"), 'public notice visible');
    check(await evaluate("document.body.innerText.includes('local-example') && intentRequests === 0"), 'only local intents loaded');
    await evaluate("sessionStorage.setItem('ui:preserveStorage','1'); document.querySelector('.public-notice button').click()");
    await delay(100);
    check(await evaluate("!document.querySelector('.public-notice')?.offsetHeight"), 'notice dismissed');
    await send('Page.reload');
    await delay(300);
    await ready();
    check(await evaluate("!document.querySelector('.public-notice')?.offsetHeight && localStorage.getItem('0xweb/public-notice-dismissed') === '1'"), 'dismissal survives reload');
    check(await evaluate("document.body.innerText.includes('local-example') && configRequests === 0 && intentRequests === 0"), 'cached public mode skips server');
};

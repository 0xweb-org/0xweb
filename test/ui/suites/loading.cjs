module.exports = async ({ send, evaluate, check, delay, ready, errors, baseUrl, screenshot }) => {
    await send('Runtime.enable'); await send('Network.enable'); await send('Page.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false });
    await send('Page.addScriptToEvaluateOnNewDocument', { source: `
        const originalFetch = window.fetch;
        window.fetch = (url, ...args) => url === '/api/c/list'
            ? new Promise(resolve => { window.finishContracts = (body, status = 200) => resolve(new Response(JSON.stringify(body), {status})); })
            : originalFetch(url, ...args);
    ` });
    await send('Network.setCacheDisabled',{cacheDisabled:true});
    await send('Page.navigate', {url:`${baseUrl}/contracts`});
    await ready();
    check(await evaluate("document.querySelector('h1')?.textContent === 'Contracts' && !!document.querySelector('.ui-loading .ui-spinner')"), 'page renders while request pending');
    check(await evaluate("!document.body.innerText.includes('No contracts installed yet.')"), 'no premature empty state');
    await evaluate("window.finishContracts([{platform:'eth',name:'TestToken',address:'0x1234'}])");
    await delay(200);
    check(await evaluate("document.body.innerText.includes('TestToken') && !document.querySelector('.ui-loading')?.getClientRects().length"), 'success replaces spinner with contracts');
    await send('Page.reload'); await delay(2000);
    await evaluate("window.finishContracts([],500)"); await delay(200);
    check(await evaluate("!!document.querySelector('[role=alert]') && !document.querySelector('.ui-loading')?.getClientRects().length"), 'error clears spinner');
    await send('Page.reload'); await delay(2000);
    await evaluate("window.finishContracts([])"); await delay(200);
    check(await evaluate("document.body.innerText.includes('No contracts installed yet.') && !document.querySelector('.ui-loading')?.getClientRects().length"), 'empty state after loading');
    await send('Network.setCacheDisabled',{cacheDisabled:true});
    await send('Page.navigate', {url:`${baseUrl}/devbook/ui`}); await delay(2000);
    check(await evaluate("document.querySelectorAll('#spinners .ui-spinner').length === 2"), 'DevBook spinner examples');
    check(errors.length === 0, 'no browser errors: ' + JSON.stringify(errors));
    
};

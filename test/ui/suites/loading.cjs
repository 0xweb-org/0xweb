module.exports = async ({ send, evaluate, check, delay, ready, errors, baseUrl, screenshot }) => {
    await send('Runtime.enable'); await send('Network.enable'); await send('Page.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false });
    await send('Page.addScriptToEvaluateOnNewDocument', { source: `
        const originalFetch = window.fetch;
        window.catalogRequests = 0;
        window.fetch = (url, ...args) => url === '/api/abi/standards'
            ? new Promise(resolve => {
                window.catalogRequests++;
                window.catalogSignal = args[0]?.signal;
                window.finishCatalog = () => resolve(Response.json([{ id: 'ERC20', name: 'ERC20', description: 'Tokens' }]));
            })
            : url === '/api/c/list'
            ? new Promise(resolve => { window.finishContracts = (body, status = 200) => resolve(new Response(JSON.stringify(body), {status})); })
            : originalFetch(url, ...args);
    ` });
    await send('Network.setCacheDisabled',{cacheDisabled:true});
    await send('Page.navigate', {url:`${baseUrl}/contracts`});
    await ready();
    check(await evaluate("document.querySelector('h1')?.textContent === 'Contracts' && !!document.querySelector('.ui-loading .ui-spinner')"), 'page renders while request pending');
    check(await evaluate("!document.body.innerText.includes('No contracts installed yet.')"), 'no premature empty state');
    await evaluate("document.querySelectorAll('.contracts-tabs button')[3].click()");
    check(await evaluate("catalogRequests === 1 && !catalogSignal && document.body.innerText.includes('Loading standard ABIs')"), 'catalog request is shared while pending and independent of page cancellation');
    await evaluate("window.finishCatalog()");
    await delay(200);
    check(await evaluate("document.body.innerText.includes('ERC20')"), 'pending catalog resolves in the standards tab');
    await evaluate("document.querySelectorAll('.contracts-tabs button')[1].click()");
    check(await evaluate("document.body.innerText.includes('No contracts in your address book.')"), 'address book loads independently while installed request is pending');
    await evaluate("window.finishContracts([{platform:'eth',name:'TestToken',address:'0x1234'}])");
    await delay(200);
    check(await evaluate("!document.body.innerText.includes('TestToken')"), 'installed response does not replace the active tab');
    await evaluate("document.querySelector('.contracts-tabs button').click()");
    check(await evaluate("document.body.innerText.includes('TestToken') && !document.querySelector('.ui-loading')?.getClientRects().length"), 'success replaces spinner with contracts');
    const reloadContracts = async () => {
        await evaluate("delete window.finishContracts");
        await send('Page.reload');
        await ready();
        for (let i = 0; i < 100; i++) {
            if (await evaluate("typeof window.finishContracts === 'function'")) {
                return;
            }
            await delay(100);
        }
        throw new Error('Contracts list request did not start');
    };
    await reloadContracts();
    await evaluate("window.finishContracts([],500)"); await delay(200);
    check(await evaluate("!!document.querySelector('[role=alert]') && !document.querySelector('.ui-loading')?.getClientRects().length"), 'error clears spinner');
    await reloadContracts();
    await evaluate("window.finishContracts([])"); await delay(200);
    check(await evaluate("document.body.innerText.includes('No contracts installed yet.') && !document.querySelector('.ui-loading')?.getClientRects().length"), 'empty state after loading');
    await send('Network.setCacheDisabled',{cacheDisabled:true});
    await send('Page.navigate', {url:`${baseUrl}/devbook/ui`});
    for (let i = 0; i < 100; i++) {
        if (await evaluate("document.querySelectorAll('#spinners .ui-spinner').length === 2")) {
            break;
        }
        await delay(100);
    }
    check(await evaluate("document.querySelectorAll('#spinners .ui-spinner').length === 2"), 'DevBook spinner examples');
    check(errors.length === 0, 'no browser errors: ' + JSON.stringify(errors));
    
};

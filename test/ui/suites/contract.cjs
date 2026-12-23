module.exports = async ({ send, evaluate, check, delay, ready, errors, baseUrl, screenshot }) => {
    await send('Emulation.setTimezoneOverride', {timezoneId:'Europe/Berlin'});
    await send('Emulation.setDeviceMetricsOverride', {width:1440,height:1000,deviceScaleFactor:1,mobile:false});
    await send('Page.addScriptToEvaluateOnNewDocument', { source: `
        const previousFetch = window.fetch;
        const address = '0x' + '1'.repeat(40);
        const abi = [
            {type:'function', name:'balanceOf', stateMutability:'view', inputs:[{name:'owner',type:'address'}], outputs:[{type:'uint256'}]},
            {type:'function', name:'name', stateMutability:'view', inputs:[], outputs:[{type:'string'}]},
            {type:'function', name:'sizes', stateMutability:'view', inputs:[], outputs:[{name:'small',type:'uint32'},{name:'medium',type:'uint64'},{name:'large',type:'uint128'}]},
            {type:'function', name:'owner', stateMutability:'view', inputs:[], outputs:[{type:'address'}]},
            {type:'function', name:'check', stateMutability:'pure', inputs:[{name:'enabled',type:'bool'}], outputs:[{type:'bool'}]},
            {type:'function', name:'balanceOf', stateMutability:'view', inputs:[{name:'id',type:'uint256'}], outputs:[{type:'uint256'}]},
            {type:'function', name:'transfer', stateMutability:'nonpayable', inputs:[{name:'to',type:'address'}], outputs:[]}
        ];
        window.readRequests = [];
        window.timelineRequests = [];
        window.fetch = (input, options) => {
            const url = new URL(input, location.href);
            let result;
            if (url.pathname === '/api/config') {
                result = {web3:{eth:{chainId:1}, polygon:{chainId:137}}, blockchainExplorer:{eth:{url:'https://etherscan.io'}}};
            } else if (url.pathname === '/api/c/list') {
                result = [{name:'Token',address,platform:'polygon'}];
            } else if (url.pathname.startsWith('/api/c/abi/')) {
                result = abi;
            } else if (url.pathname === '/api/abi/get') {
                result = {[address]: abi};
            } else if (url.pathname.startsWith('/api/c/timeline/')) {
                window.timelineRequests.push({path:decodeURIComponent(url.pathname),params:Object.fromEntries(url.searchParams)});
                result = [{block:{number:1,timestamp:1797000000},value:'123456789012345678901',error:null}];
            } else if (url.pathname.startsWith('/api/c/read/')) {
                window.readRequests.push({path:decodeURIComponent(url.pathname),params:Object.fromEntries(url.searchParams)});
                return new Promise(resolve => {
                    window.finishRead = () => resolve(new Response(JSON.stringify(window.readError ? {message:'Execution reverted'} : (window.readResult ?? '123456789012345678901')), {status:window.readError ? 500 : 200}));
                });
            } else {
                return previousFetch(input, options);
            }
            return Promise.resolve(new Response(JSON.stringify(result), {status:200}));
        };
    ` });
    const until = async expression => {
        for (let i = 0; i < 100; i++) {
            if (await evaluate(expression)) { return; }
            await delay(100);
        }
        throw new Error('Timed out: ' + expression + '\n' + JSON.stringify(errors));
    };
    await send('Page.navigate', {url:baseUrl + '/contracts'});
    await ready();
    await until("!!document.querySelector('a[href=\"/contract/Token?chain=polygon\"]')");
    check(true, 'installed contract links include network');
    await evaluate("document.querySelector('a[href=\"/contract/Token?chain=polygon\"]').click()");
    await until("document.querySelectorAll('.contract-function').length === 7");
    check(await evaluate("document.querySelector('.contract-page h1').textContent === 'Token' && document.querySelector('.contract-page').textContent.includes('polygon')"), 'name route loads installed network and ABI');
    await evaluate("document.querySelector('.contract-read-form').requestSubmit()");
    await until("document.querySelector('.contract-detail').textContent.includes('Enter a value')");
    check(await evaluate('readRequests.length === 0'), 'missing input blocks request');
    await evaluate("var input = document.querySelector('.contract-argument'); input.value = '0x' + '2'.repeat(40); input.dispatchEvent(new Event('input',{bubbles:true})); input.dispatchEvent(new Event('change',{bubbles:true})); document.querySelector('.contract-read-form').requestSubmit()");
    await until('readRequests.length === 1');
    check(await evaluate("readRequests[0].params.chain === 'polygon' && readRequests[0].params.arg0 === '0x' + '2'.repeat(40) && readRequests[0].path.includes('balanceOf(address owner)')"), 'read sends full ABI and bound inputs');
    check(await evaluate("document.querySelector('.contract-read-form button').disabled"), 'busy button prevents duplicate reads');
    await evaluate('finishRead()');
    await until("!!document.querySelector('.contract-result')");
    check(await evaluate("document.querySelector('.contract-result').textContent.includes('123456789012345678901')"), 'large output remains exact');
    check(await evaluate("document.querySelector('.contract-result .ui-bigint-value').textContent === '123456789012345678901'"), 'uint256 output uses BigInt label without precision loss');
    check(await evaluate("timelineRequests.length === 0 && !!document.querySelector('.timeline-viewer') && document.querySelector('.timeline-argument').value === '0x' + '2'.repeat(40)"), 'view timeline shares read arguments and waits for refresh');
    check(await evaluate("Boolean(document.querySelector('.contract-result').compareDocumentPosition(document.querySelector('.timeline-viewer')) & Node.DOCUMENT_POSITION_FOLLOWING)"), 'timeline follows result panel');
    await evaluate("document.querySelector('.timeline-viewer button').click()");
    await until("timelineRequests.length === 1 && !!document.querySelector('.timeline-viewer .apexcharts-svg')");
    check(await evaluate("timelineRequests[0].params.chain === 'polygon' && timelineRequests[0].params.arg0 === '0x'+'2'.repeat(40) && timelineRequests[0].path.includes('balanceOf(address owner)')"), 'timeline uses current contract chain ABI and arguments');
    await screenshot('read-result');
    await evaluate("var input = document.querySelector('.contract-argument'); input.value = 'not-an-address'; input.dispatchEvent(new Event('input',{bubbles:true}))");
    check(await evaluate("document.querySelector('.ui-field-error').textContent.includes('valid address') && document.querySelector('.contract-argument').getAttribute('aria-invalid') === 'true'"), 'invalid address shows an inline field error while typing');
    await evaluate("document.querySelector('.contract-read-form').requestSubmit()");
    check(await evaluate('readRequests.length === 1'), 'invalid draft cannot submit a previous valid address');
    await evaluate("var input = document.querySelector('.contract-argument'); input.value = '0x' + '2'.repeat(40); input.dispatchEvent(new Event('input',{bubbles:true}))");
    check(await evaluate("document.querySelector('.contract-argument').getAttribute('aria-invalid') === 'false' && ![...document.querySelectorAll('.ui-field-error')].some(x => x.offsetParent)"), 'correcting input clears the inline error');
    check(await evaluate("JSON.stringify([...document.querySelectorAll('.contract-function-group')].map(group => ({name:group.querySelector('h2').textContent, functions:[...group.querySelectorAll('.contract-function span')].map(x => x.textContent)}))) === JSON.stringify([{name:'Read',functions:['balanceOf','balanceOf','check','name','owner','sizes']},{name:'Write',functions:['transfer']}])"), 'read and write groups sorted by function name');
    await evaluate("[...document.querySelectorAll('.contract-function')].find(x => x.title.includes('function name(')).click()");
    await until('readRequests.length === 2');
    check(await evaluate("mask.Compo.find(window.app, 'TimelineChartViewer').abi.name === 'name' && !document.querySelector('.timeline-viewer .apexcharts-svg')"), 'switching functions resets the timeline');
    check(await evaluate("readRequests[1].path.includes('name()') && readRequests[1].params.arg0 == null"), 'zero-input functions read automatically on selection');
    await evaluate("[...document.querySelectorAll('.contract-function')].find(x => x.title.includes('function transfer(')).click(); finishRead()");
    await delay(100);
    check(await evaluate("!document.querySelector('.timeline-viewer')"), 'write functions do not show historical timeline');
    await until("document.querySelector('.contract-detail')?.textContent.includes('future update')");
    check(await evaluate("![...document.querySelectorAll('.contract-read-form, .contract-result')].some(x => x.offsetParent) && document.querySelector('.contract-detail').textContent.includes('future update')"), 'writes disabled and stale read discarded');
    await evaluate("var search = document.querySelector('.contract-search'); search.value = 'uint256 id'; search.dispatchEvent(new Event('input',{bubbles:true})); search.dispatchEvent(new Event('change',{bubbles:true}))");
    await until("document.querySelectorAll('.contract-function').length === 1");
    check(await evaluate("document.querySelectorAll('.contract-function-group').length === 1 && document.querySelector('.contract-function-group-title').textContent === 'Read'"), 'search hides empty groups');
    await evaluate("document.querySelector('.contract-function').click(); var input = document.querySelector('.contract-argument'); input.value = '999999999999999999'; input.dispatchEvent(new Event('change',{bubbles:true})); document.querySelector('.contract-read-form').requestSubmit()");
    await until('readRequests.length === 3');
    check(await evaluate("readRequests[2].path.includes('balanceOf(uint256 id)')"), 'overloaded function selected by full signature');
    await evaluate('window.readError = true; finishRead()');
    await until("document.querySelector('.contract-detail').textContent.includes('Execution reverted')");
    check(true, 'read error displayed');
    await send('Emulation.setDeviceMetricsOverride', {width:390,height:844,deviceScaleFactor:1,mobile:false});
    await screenshot('mobile');
    check(await evaluate('document.documentElement.scrollWidth <= 390'), 'mobile has no horizontal overflow');
    await send('Page.navigate', {url:baseUrl + '/contract/0x' + '1'.repeat(40) + '?chain=eth'});
    await until("document.querySelectorAll('.contract-function').length === 7");
    check(await evaluate("document.querySelector('.contract-page').textContent.includes('eth')"), 'direct address route loads explorer ABI');
    await evaluate("window.readResult = '<b>Token</b>'; [...document.querySelectorAll('.contract-function')].find(x => x.title.includes('function name(')).click()");
    await until('readRequests.length === 1');
    await evaluate('finishRead()');
    await until("!!document.querySelector('.contract-output-string')");
    check(await evaluate("document.querySelector('.contract-output-string').textContent.includes('<b>Token</b>') && !document.querySelector('.contract-output-string b') && getComputedStyle(document.querySelector('.contract-output-string')).color === 'rgb(34, 134, 58)'"), 'strings render escaped in syntax green');
    await evaluate("window.readResult = '0x' + '3'.repeat(40); [...document.querySelectorAll('.contract-function')].find(x => x.title.includes('function owner(')).click()");
    await until('readRequests.length === 2');
    await evaluate('finishRead()');
    await until("!!document.querySelector('.contract-result .ui-address-link')");
    check(await evaluate("document.querySelector('.contract-result .ui-address-link-address').textContent === '0x' + '3'.repeat(40) && document.querySelector('.contract-result a').href === 'https://etherscan.io/address/0x' + '3'.repeat(40)"), 'address output uses full explorer link');
    await evaluate("window.readResult = {small:42,medium:'18446744073709551615',large:'340282366920938463463374607431768211455'}; [...document.querySelectorAll('.contract-function')].find(x => x.title.includes('function sizes(')).click()");
    await until('readRequests.length === 3');
    await evaluate('finishRead()');
    await until("!!document.querySelector('.contract-output-number')");
    check(await evaluate("document.querySelector('.contract-output-number').textContent === '42' && getComputedStyle(document.querySelector('.contract-output-number')).color === 'rgb(5, 80, 174)'"), 'small unsigned integers use syntax blue');
    check(await evaluate("JSON.stringify([...document.querySelectorAll('.contract-result .ui-bigint-value')].map(x => x.textContent)) === JSON.stringify(['18446744073709551615','340282366920938463463374607431768211455'])"), 'uint64 and uint128 retain exact values in BigInt labels');
    await evaluate("document.querySelector('.contract-header-status .block-picker-trigger').click(); var block = document.querySelector('.block-picker-block'); block.value = '0'; block.dispatchEvent(new Event('input',{bubbles:true})); document.querySelector('.block-picker-footer button:last-child').click()");
    await until('readRequests.length === 4');
    check(await evaluate("readRequests[3].params.block === '0' && readRequests[3].path.includes('sizes()')"), 'header picker applies block zero and refreshes zero-input reads');
    check(await evaluate("![...document.querySelectorAll('.contract-result')].some(x => x.offsetParent)"), 'changing block clears previous results');
    await evaluate('finishRead()');
    await evaluate("document.querySelector('.block-picker-trigger').click(); var date = document.querySelector('.block-picker-date'); date.value = '2026-12-21T12:30'; date.dispatchEvent(new Event('change',{bubbles:true})); document.querySelector('.block-picker-footer button:last-child').click()");
    await until('readRequests.length === 5');
    check(await evaluate("readRequests[4].params.block === '2026-12-21T11:30:00.000Z'"), 'local date sent as UTC ISO block parameter');
    await evaluate('finishRead()');
    await evaluate("document.querySelector('.block-picker-trigger').click(); document.querySelector('.block-picker-latest').click(); document.querySelector('.block-picker-footer button:last-child').click()");
    await until('readRequests.length === 6');
    check(await evaluate("!('block' in readRequests[5].params)"), 'latest omits the historical block parameter');
    await evaluate('finishRead()');
    await evaluate("[...document.querySelectorAll('.contract-function')].find(x => x.title.includes('function check(')).click()");
    check(await evaluate("!document.querySelector('.timeline-viewer')"), 'pure functions do not show historical timeline');
    check(errors.length === 0, JSON.stringify(errors));
};

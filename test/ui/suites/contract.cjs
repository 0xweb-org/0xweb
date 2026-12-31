module.exports = async ({ send, evaluate, check, delay, ready, errors, baseUrl, screenshot }) => {
    await send('Emulation.setTimezoneOverride', {timezoneId:'Europe/Berlin'});
    await send('Emulation.setDeviceMetricsOverride', {width:1440,height:1000,deviceScaleFactor:1,mobile:false});
    await send('Page.addScriptToEvaluateOnNewDocument', { source: `
        const previousFetch = window.fetch;
        Object.defineProperty(navigator, 'clipboard', { value: { writeText: async value => { window.copiedResult = value; } } });
        const address = '0x' + '1'.repeat(40);
        const abi = [
            {type:'function', name:'name', stateMutability:'view', inputs:[], outputs:[{type:'string'}]},
            {type:'function', name:'balanceOf', stateMutability:'view', inputs:[{name:'owner',type:'address'}], outputs:[{type:'uint256'}]},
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
            } else if (url.pathname.startsWith('/api/c/info/')) {
                result = {
                    contractName: 'Vault', implementation: '0x' + '2'.repeat(40),
                    files: [
                        {path:'./0xc/eth/Contract/Contract/lib/Base.sol',content:'// <b>Base</b>'},
                        {path:'./0xc/eth/Contract/Contract/contracts/src/Vault.sol',content:'contract Vault is Base { mapping(address => uint) public balances; int128 delta; bool active; bytes32 key; string label = "address"; /* uint */ }'}
                    ]
                };
            } else if (url.pathname === '/api/c/list') {
                result = [{name:'chainlink/Token',address,platform:'polygon'}, {name:'Token',address,platform:'polygon'}];
            } else if (url.pathname.startsWith('/api/c/vars/')) {
                window.storageReads = [];
                result = [
                    { name:'supply', type:'uint256', slot:2, position:0 },
                    { name:'admin', type:'address', slot:1, position:0 },
                    { name:'balances', type:'mapping(address => uint256)', slot:3, position:0 }
                ];
            } else if (url.pathname.startsWith('/api/c/var/')) {
                storageReads.push(decodeURIComponent(url.pathname));
                result = url.pathname.endsWith('/admin') ? address : '123456789';
            } else if (url.pathname.startsWith('/api/c/var-timeline/')) {
                window.storageTimeline = { path:decodeURIComponent(url.pathname), params:Object.fromEntries(url.searchParams) };
                result = [{block:{number:1,timestamp:1797000000},value:'123456789',error:null}];
            } else if (url.pathname.startsWith('/api/c/abi/')) {
                window.abiPath = url.pathname;
                result = abi;
            } else if (url.pathname.startsWith('/api/c/events/')) {
                result = {logs:[],next:null,scanned:null};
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
    await until("!!document.querySelector('a[href=\"/c/chainlink%2FToken?chain=polygon\"]')");
    check(true, 'installed contract links encode slashes and include network');
    await evaluate("document.querySelector('a[href=\"/c/chainlink%2FToken?chain=polygon\"]').click()");
    await until("document.querySelectorAll('.contract-function').length === 7");
    check(await evaluate("window.abiPath === '/api/c/abi/chainlink%2FToken' && [...document.querySelectorAll('.contract-tabs a')].every(a => a.pathname.startsWith('/c/chainlink%2FToken/'))"), 'package name encoded once for ABI and tabs');
    check(await evaluate("document.querySelector('.contract-function').classList.contains('active') && document.querySelectorAll('.contract-function.active').length === 1"), 'initial selection follows sorted display order rather than ABI order');
    check(await evaluate("document.querySelector('.contract-page h1').textContent === 'chainlink/Token' && document.querySelector('.contract-title .contract-network')?.textContent === 'Polygon'"), 'name route loads installed network and ABI');
    await screenshot('initial');
    await evaluate("document.querySelector('.contract-heading .ui-address-link-copy').click()");
    check(await evaluate("window.copiedResult === '0x' + '1'.repeat(40)"), 'header copies the full address');
    check(await evaluate("document.querySelector('.contract-detail > .ui-panel:first-of-type .ui-panel-title .ui-badge')?.textContent === 'Read' && [...document.querySelectorAll('.contract-function-count')].map(el => el.textContent).join(',') === '6,1'"), 'selected method badge and group counts');
    await evaluate("document.querySelector('.contract-read-form').requestSubmit()");
    await until("document.querySelector('.contract-detail').textContent.includes('Enter a value')");
    check(await evaluate('readRequests.length === 0'), 'missing input blocks request');
    await evaluate(`localStorage.setItem('0xweb/accounts', JSON.stringify([{name:'Recipient', type:'eoa', address:'0x'+'2'.repeat(40)}]));
        document.querySelector('.contract-read-form .address-picker-trigger').click()`);
    await until("!!document.querySelector('.contract-read-form .account-picker-menu:popover-open .account-picker-option')");
    await evaluate("document.querySelector('.contract-read-form .account-picker-option').click()");
    check(await evaluate("document.querySelector('.contract-argument').value === '0x'+'2'.repeat(40) && document.querySelector('.contract-argument').getAttribute('aria-invalid') === 'false' && !document.querySelector(':popover-open') && !readRequests.length"), 'address picker fills and validates without submitting');
    await evaluate("document.querySelector('.contract-read-form').requestSubmit()");
    await until('readRequests.length === 1');
    check(await evaluate("readRequests[0].params.chain === 'polygon' && readRequests[0].params.arg0 === '0x' + '2'.repeat(40) && readRequests[0].path.includes('balanceOf(address owner)')"), 'read sends full ABI and bound inputs');
    check(await evaluate("document.querySelector('.contract-read-form button[type=submit]').disabled"), 'busy button prevents duplicate reads');
    await evaluate('finishRead()');
    await until("!!document.querySelector('.contract-result')");
    check(await evaluate("document.querySelector('.contract-result').textContent.includes('123456789012345678901')"), 'large output remains exact');
    check(await evaluate("document.querySelector('.contract-result .ui-bigint-value').textContent === '123456789012345678901'"), 'uint256 output uses BigInt label without precision loss');
    check(await evaluate("timelineRequests.length === 0 && !!document.querySelector('.timeline-viewer') && !document.querySelector('.timeline-argument') && mask.Compo.find(window.app, 'TimelineChartViewer').model.inputs === mask.Compo.find(window.app, 'ContractFunctionsPage').model.selected.inputs"), 'embedded timeline reuses read arguments without duplicate fields and waits for refresh');
    check(await evaluate("Boolean(document.querySelector('.contract-result').compareDocumentPosition(document.querySelector('.timeline-viewer')) & Node.DOCUMENT_POSITION_FOLLOWING)"), 'timeline follows result panel');
    await evaluate("document.querySelector('.timeline-viewer button').click()");
    await until("timelineRequests.length === 1 && !!document.querySelector('.timeline-viewer .apexcharts-svg')");
    check(await evaluate("timelineRequests[0].params.chain === 'polygon' && timelineRequests[0].params.arg0 === '0x'+'2'.repeat(40) && timelineRequests[0].path.includes('balanceOf(address owner)')"), 'timeline uses current contract chain ABI and arguments');
    await screenshot('read-result');
    await evaluate("var input = document.querySelector('.contract-argument'); input.value = 'not-an-address'; input.dispatchEvent(new Event('input',{bubbles:true}))");
    check(await evaluate("document.querySelector('.ui-field-error').textContent.includes('valid address') && document.querySelector('.contract-argument').getAttribute('aria-invalid') === 'true'"), 'invalid address shows an inline field error while typing');
    await evaluate("document.querySelector('.contract-read-form').requestSubmit()");
    check(await evaluate('readRequests.length === 1'), 'invalid draft cannot submit a previous valid address');
    await evaluate("document.querySelector('.contract-read-form .address-picker-trigger').click()");
    await until("document.activeElement.matches('.account-picker-search input')");
    await send('Input.dispatchKeyEvent', {type:'keyDown', key:'Enter', code:'Enter', windowsVirtualKeyCode:13});
    await send('Input.dispatchKeyEvent', {type:'keyUp', key:'Enter', code:'Enter', windowsVirtualKeyCode:13});
    check(await evaluate("document.activeElement.matches('.contract-argument') && document.activeElement.value === '0x'+'2'.repeat(40) && readRequests.length === 1"), 'Enter reselects an address after manual edits without submitting');
    check(await evaluate("document.querySelector('.contract-argument').getAttribute('aria-invalid') === 'false' && ![...document.querySelectorAll('.ui-field-error')].some(x => x.offsetParent)"), 'correcting input clears the inline error');
    check(await evaluate("JSON.stringify([...document.querySelectorAll('.contract-function-group')].map(group => ({name:group.querySelector('h2').textContent, functions:[...group.querySelectorAll('.contract-function-name')].map(x => x.textContent)}))) === JSON.stringify([{name:'Read',functions:['balanceOf','balanceOf','check','name','owner','sizes']},{name:'Write',functions:['transfer']}])"), 'read and write groups sorted by function name');
    check(await evaluate(`(() => {
        const read = document.querySelector('.contract-function .ui-badge-info');
        const write = document.querySelector('.contract-function .ui-badge-warning');
        return read?.textContent === 'Read' && write?.textContent === 'Write'
            && getComputedStyle(read).backgroundColor !== getComputedStyle(write).backgroundColor;
    })()`), 'read and write tags have distinct colors');
    await evaluate("[...document.querySelectorAll('.contract-function')].find(x => x.title.includes('function name(')).click()");
    await until('readRequests.length === 2');
    check(await evaluate("mask.Compo.find(window.app, 'TimelineChartViewer').abi.name === 'name' && !document.querySelector('.timeline-viewer .apexcharts-svg')"), 'switching functions resets the timeline');
    check(await evaluate("readRequests[1].path.includes('name()') && readRequests[1].params.arg0 == null"), 'zero-input functions read automatically on selection');
    await evaluate("[...document.querySelectorAll('.contract-function')].find(x => x.title.includes('function transfer(')).click(); finishRead()");
    await delay(100);
    check(await evaluate("!document.querySelector('.timeline-viewer')"), 'write functions do not show historical timeline');
    await until("!!document.querySelector('.contract-writer')");
    check(await evaluate("![...document.querySelectorAll('.contract-read-form, .contract-result')].some(x => x.offsetParent) && !!document.querySelector('.contract-writer')"), 'writer displayed and stale read discarded');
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
    await send('Page.navigate', {url:baseUrl + '/c/0x' + '1'.repeat(40) + '?chain=eth'});
    await until("document.querySelectorAll('.contract-function').length === 7");
    check(await evaluate("document.querySelector('.contract-title .contract-network')?.textContent === 'Ethereum'"), 'direct address route loads explorer ABI');
    await until('readRequests.length === 1');
    check(await evaluate("readRequests.shift().path.includes('name()')"), 'recent contract metadata reads name when symbol is absent');
    await evaluate("window.readResult = 'Test Token'; finishRead()");
    await until("JSON.parse(localStorage.getItem('0xweb/accounts/recent'))[0].name === 'Test Token'");
    await evaluate("window.readResult = '<b>Token</b>'; [...document.querySelectorAll('.contract-function')].find(x => x.title.includes('function name(')).click()");
    await until('readRequests.length === 1');
    await evaluate('finishRead()');
    await until("!!document.querySelector('.contract-output-string')");
    check(await evaluate("document.querySelector('.contract-output-string').textContent.includes('<b>Token</b>') && !document.querySelector('.contract-output-string b') && getComputedStyle(document.querySelector('.contract-output-string')).color === 'rgb(34, 134, 58)'"), 'strings render escaped in syntax green');
    await evaluate("window.readResult = '0x' + '3'.repeat(40); [...document.querySelectorAll('.contract-function')].find(x => x.title.includes('function owner(')).click()");
    await until('readRequests.length === 2');
    check(await evaluate("document.querySelector('.contract-signature .token.function').textContent === 'owner' && document.querySelector('.contract-signature .token.address').textContent === 'address'"), 'selected method highlights its name and return type');
    await evaluate('finishRead()');
    await until("!!document.querySelector('.contract-result .ui-address-link')");
    check(await evaluate("getComputedStyle(document.querySelector('.contract-output-heading .token.address')).color === 'rgb(8, 116, 124)'"), 'address output type uses Solidity highlighting');
    check(await evaluate("document.querySelector('.contract-result .ui-address-link-address').textContent === '0x' + '3'.repeat(40) && document.querySelector('.contract-result a').href === 'https://etherscan.io/address/0x' + '3'.repeat(40)"), 'address output uses full explorer link');
    await evaluate("window.readResult = {small:42,medium:'18446744073709551615',large:'340282366920938463463374607431768211455'}; [...document.querySelectorAll('.contract-function')].find(x => x.title.includes('function sizes(')).click()");
    await until('readRequests.length === 3');
    await evaluate('finishRead()');
    await until("!!document.querySelector('.contract-output-number')");
    check(await evaluate("document.querySelectorAll('.contract-output-heading .token.number').length === 3"), 'all integer output types use numeric highlighting');
    check(await evaluate("document.querySelector('.contract-output-number').textContent === '42' && getComputedStyle(document.querySelector('.contract-output-number')).color === 'rgb(5, 80, 174)'"), 'small unsigned integers use syntax blue');
    check(await evaluate("JSON.stringify([...document.querySelectorAll('.contract-result .ui-bigint-value')].map(x => x.textContent)) === JSON.stringify(['18446744073709551615','340282366920938463463374607431768211455'])"), 'uint64 and uint128 retain exact values in BigInt labels');
    await evaluate("document.querySelector('.contract-copy-result').click()");
    check(await evaluate("document.querySelector('.contract-result-block').textContent === 'Latest' && copiedResult === JSON.stringify(readResult, null, 2)"), 'copy preserves every output and exact integers');
    await screenshot('multi-result');
    for (const width of [820, 1366]) {
        await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false });
        await delay(250);
        await screenshot('result-' + width);
        check(await evaluate(`(() => {
            const bar = document.querySelector('.contract-result .ui-bigint-label');
            const units = bar.querySelector('.ui-bigint-units');
            return document.documentElement.scrollWidth <= innerWidth
                && bar.offsetWidth === bar.parentElement.clientWidth
                && Math.abs(bar.getBoundingClientRect().right - units.getBoundingClientRect().right - 13) <= 1;
        })()`), 'full width result and right-aligned units at ' + width);
    }
    await send('Emulation.setDeviceMetricsOverride', {width:390,height:844,deviceScaleFactor:1,mobile:false});
    await evaluate("document.querySelector('.contract-header-status .block-picker-trigger').click(); var block = document.querySelector('.block-picker-block'); block.value = '0'; block.dispatchEvent(new Event('input',{bubbles:true})); document.querySelector('.block-picker-footer button:last-child').click()");
    await until('readRequests.length === 4');
    check(await evaluate("readRequests[3].params.block === '0' && readRequests[3].path.includes('sizes()')"), 'header picker applies block zero and refreshes zero-input reads');
    check(await evaluate("![...document.querySelectorAll('.contract-result')].some(x => x.offsetParent)"), 'changing block clears previous results');
    await evaluate('finishRead()');
    await until("document.querySelector('.contract-result-block')?.textContent === '#0'");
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
    await evaluate("window.routingMarker = {}; window.functionsInstance = mask.Compo.find(window.app, 'ContractFunctionsPage'); document.querySelector('.contract-tabs a[href*=events]').click()");
    await until("!!document.querySelector('.contract-events-page')");
    check(await evaluate("location.pathname.endsWith('/events') && new URLSearchParams(location.search).get('chain') === 'eth' && !!window.routingMarker && document.querySelector('.contract-tabs .active').textContent === 'Events'"), 'events tab navigates without reload and preserves chain');
    await evaluate("document.querySelector('.contract-tabs a[href*=code]').click()");
    await until("!!document.querySelector('.contract-code-page')");
    check(await evaluate("document.querySelector('.contract-tabs .active').textContent === 'Code'"), 'code tab selects nested view');
    await evaluate('history.back()');
    await until("!!document.querySelector('.contract-events-page')");
    check(await evaluate("location.pathname.endsWith('/events') && document.querySelector('.contract-tabs .active').textContent === 'Events'"), 'browser back restores nested view');
    await evaluate("document.querySelector('.contract-tabs a[href*=functions]').click()");
    await until("!!document.querySelector('.contract-search')");
    check(await evaluate("mask.Compo.find(window.app, 'ContractFunctionsPage') === window.functionsInstance"), 'returning to functions retains function state');
    await evaluate("ruta.navigate('/c/Other/functions?chain=polygon'); void 0");
    await until("document.querySelector('.contract-page h1')?.textContent === 'Other' && document.querySelectorAll('.contract-function').length === 7");
    check(await evaluate("mask.Compo.find(window.app, 'ContractFunctionsPage') !== window.functionsInstance && document.querySelector('.contract-tabs a').getAttribute('href').startsWith('/c/Other/functions?chain=polygon&fn=')"), 'changing contract recreates cached functions and updates links');
    await evaluate("ruta.navigate('/contracts'); void 0");
    await until("!!document.querySelector('a[href*=Token]')");
    await evaluate("ruta.navigate('/c/Other/code?chain=eth'); void 0");
    await until("!!document.querySelector('.contract-code-page')");
    await until("document.querySelector('.contract-code-page').textContent.includes('Other')");
    check(await evaluate("!document.querySelector('.contract-ask-ai')?.offsetHeight"), 'no AI button without source files');
    check(await evaluate("document.querySelector('.contract-code-page').textContent.includes('Other') && document.querySelector('.contract-tabs a').getAttribute('href').endsWith('?chain=eth')"), 'returning from another root view updates contract context');
    await send('Page.navigate', {url:baseUrl + '/contract/chainlink%2Foracle-eth?chain=eth'});
    await ready();
    await until("!!window.abiPath");
    check(await evaluate("location.pathname === '/c/chainlink%2Foracle-eth' && new URLSearchParams(location.search).get('chain') === 'eth' && window.abiPath === '/api/c/abi/chainlink%2Foracle-eth' && document.querySelector('.contract-page h1').textContent === 'chainlink/oracle-eth'"), 'legacy bookmark preserves the encoded slash and chain: ' + await evaluate('location.href'));

    for (const section of ['functions', 'events', 'code']) {
        await send('Page.navigate', {url:baseUrl + '/c/chainlink%2FToken/' + section + '?chain=polygon'});
        await ready();
        await until(section === 'functions' ? "document.querySelectorAll('.contract-function').length === 7" : "!!document.querySelector('.contract-" + section + "-page')");
        check(await evaluate("document.querySelector('.contract-tabs .active').textContent.toLowerCase() === " + JSON.stringify(section)), 'direct URL loads ' + section);
        await until("document.querySelector('.contract-shell > header .ui-address-link') != null");
        if (section !== 'code') {
            await until("!!window.abiPath");
            check(await evaluate("window.abiPath === '/api/c/abi/chainlink%2FToken'"), 'direct ' + section + ' decodes package name');
        }
        check(await evaluate(`(() => {
            var shell = document.querySelector('.contract-shell');
            var header = shell.querySelector(':scope > header');
            var tabs = shell.querySelector('.contract-tabs');
            var bounds = tabs.getBoundingClientRect();
            var style = getComputedStyle(shell);
            return header.getBoundingClientRect().bottom <= bounds.top
                && bounds.left >= shell.getBoundingClientRect().left + parseFloat(style.paddingLeft) - 1
                && bounds.right <= shell.getBoundingClientRect().right - parseFloat(style.paddingRight) + 1
                && document.querySelectorAll('.contract-shell .page').length === 0;
        })()`), 'shared header precedes page-width tabs on ' + section);
        if (section === 'functions') {
            check(await evaluate(`(() => {
                var tabs = document.querySelector('.contract-tabs').getBoundingClientRect();
                var picker = document.querySelector('.contract-header-status').getBoundingClientRect();
                var panel = document.querySelector('.contract-detail > .ui-panel:first-of-type > .ui-panel-header').getBoundingClientRect();
                return picker.top >= tabs.bottom && picker.right < panel.right && panel.right - picker.right < 25;
            })()`), 'Functions block picker remains aligned at top right');
            await screenshot('shared-header');
        }

    }
    await send('Page.navigate', {url:baseUrl + '/c/Token/functions?chain=polygon&fn=balanceOf(uint256)&extra=keep'});
    await ready();
    await until("window.mask?.Compo.find(window.app, 'ContractFunctionsPage')?.model.selected?.signature.includes('uint256 id')");
    check(await evaluate("new URLSearchParams(location.search).get('fn') === 'balanceOf(uint256)' && new URLSearchParams(location.search).get('extra') === 'keep'"), 'canonical signature restores an overloaded function and preserves query parameters');
    await evaluate("[...document.querySelectorAll('.contract-function')].find(x => x.title.includes('function transfer(')).click()");
    check(await evaluate("new URLSearchParams(location.search).get('fn') === 'transfer' && new URLSearchParams(location.search).get('chain') === 'polygon'"), 'selection updates fn without losing chain');
    await evaluate('window.beforeReload = true');
    await send('Page.reload');
    await ready();
    await until("!window.beforeReload && window.mask?.Compo.find(window.app, 'ContractFunctionsPage')?.model.selected?.name === 'transfer'");
    check(true, 'refresh restores selected write function');
    await send('Page.navigate', {url:baseUrl + '/c/Token/functions?chain=polygon&fn=missing'});
    await ready();
    await until("document.querySelector('.contract-function.active') != null");
    check(await evaluate("document.querySelector('.contract-function').classList.contains('active') && new URLSearchParams(location.search).get('fn') === 'balanceOf(address)'"), 'unknown fn falls back to first sorted function and normalizes URL');
    await send('Page.navigate', {url:baseUrl + '/c/0x' + '1'.repeat(40) + '/code?chain=eth'});
    await ready();
    await until("document.querySelector('.contract-source')?.textContent.includes('contract Vault')");
    check(await evaluate("document.querySelector('pre.ui-prism.contract-source > code .token.keyword')?.textContent === 'contract' && !document.querySelector('.contract-source').hasAttribute('content')"), 'Prism renders Solidity in a single styled pre without duplicating source in attributes');
    check(await evaluate(`(() => {
        const code = document.querySelector('.contract-source');
        const types = [...code.querySelectorAll('.token.builtin > .token')];
        return types.map(x => x.classList[1]).join(',') === 'address,number,number,boolean,bytes,string'
            && new Set(types.map(x => getComputedStyle(x).color)).size === 5
            && !code.querySelector('.comment .builtin, .string .builtin');
    })()`), 'Solidity source distinguishes ABI types and preserves comments and strings');
    check(await evaluate("document.querySelector('.contract-title h1').textContent === 'Vault' && document.querySelector('.contract-title .contract-proxy').textContent === 'Proxy'"), 'address route shows name and proxy badge');
    check(await evaluate(`(() => {
        const file = document.querySelector('.contract-source-file[aria-current=true]');
        return file?.title === 'contracts/src/Vault.sol' && file.offsetHeight > 0
            && document.querySelectorAll('.source-folder[open]').length === 2
            && !document.querySelector('.contract-sources').textContent.includes('0xc/')
            && document.querySelector('.contract-implementation .ui-address-link');
    })()`), 'tree removes the common prefix and opens the entry file path');
    check(await evaluate("document.querySelector('.source-tree').getBoundingClientRect().bottom <= document.querySelector('.source-editor').getBoundingClientRect().top"), 'mobile stacks source files above the code');
    await send('Emulation.setDeviceMetricsOverride', {width:1440,height:1000,deviceScaleFactor:1,mobile:false});
    check(await evaluate("document.querySelector('.source-tree').getBoundingClientRect().right <= document.querySelector('.source-editor').getBoundingClientRect().left"), 'desktop shows the file tree beside the code');
    await screenshot('source-tree');
    const filterSources = query => evaluate(`(() => {
        const input = document.querySelector('.source-filter');
        input.value = ${JSON.stringify(query)};
        input.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    await filterSources('LIB/ba');
    check(await evaluate("document.querySelectorAll('.contract-source-file').length === 1 && document.querySelector('.contract-source-file').offsetHeight > 0 && document.querySelector('.contract-source-file').title === 'lib/Base.sol'"), 'case-insensitive path match opens nested files');
    await filterSources('missing');
    check(await evaluate("document.querySelector('.source-empty')?.offsetHeight && document.querySelector('.contract-source').textContent.includes('contract Vault')"), 'empty search results keep the open source');
    await filterSources('');
    check(await evaluate("document.querySelectorAll('.contract-source-file').length === 2 && document.querySelector('.contract-source-file[aria-current=true]').offsetHeight > 0"), 'clearing search restores the selected path');
    await evaluate("var file=document.querySelector('.contract-source-file[title=\"lib/Base.sol\"]'); file.closest('details').querySelector('summary').click(); file.click()");
    check(await evaluate("file.getAttribute('aria-current') === 'true' && document.querySelectorAll('.contract-source-file[aria-current=true]').length === 1 && document.querySelector('.source-path').textContent === 'lib/Base.sol'"), 'tree changes the selected file and relative path');
    check(await evaluate("document.querySelector('.contract-source').textContent.includes('<b>Base</b>') && !document.querySelector('.contract-source b') && !!document.querySelector('.contract-source .token.comment') && !document.querySelector('.contract-source .token.keyword')"), 'source switch updates highlighting and escapes HTML');
    await evaluate(`Object.defineProperty(window, 'LanguageModel', { configurable: true, value: {
        availability: async () => 'available',
        create: async options => {
            window.contractPrompt = options.initialPrompts[0].content;
            return Object.assign(new EventTarget(), {destroy() {}});
        }
    }}); document.querySelector('.contract-ask-ai').click()`);
    await until("document.querySelector('.ai-assistant-start')?.offsetHeight > 0");
    check(await evaluate("document.querySelector('.ai-assistant-context').textContent.includes('Vault')"), 'contract header opens the global assistant');
    await evaluate("document.querySelector('.ai-assistant-start').click()");
    await until('!!window.contractPrompt');
    check(await evaluate("contractPrompt.includes('contract Vault is Base') && contractPrompt.includes('<b>Base</b>') && contractPrompt.includes('0x'+'2'.repeat(40)) && contractPrompt.includes('0x'+'1'.repeat(40))"), 'model receives implementation files and both addresses');
    await send('Page.navigate', {url:baseUrl + '/c/chainlink%2FToken/storage?chain=polygon'});
    await ready();
    await until("!!document.querySelector('.contract-result .ui-address-link')");
    check(await evaluate("document.querySelector('.contract-tabs a.active').textContent === 'Storage' && storageReads[0] === '/api/c/var/chainlink/Token/admin'"), 'storage tab reads first sorted variable');
    await evaluate("document.querySelectorAll('.contract-function')[2].click()");
    await until("document.querySelector('.contract-result')?.textContent.includes('123456789')");
    check(await evaluate("storageReads[1].endsWith('/supply') && location.search.includes('var=supply')"), 'variable click automatically reads storage');
    await evaluate("document.querySelector('.timeline-refresh').click()");
    await until("!!window.storageTimeline && !!document.querySelector('.timeline-viewer .apexcharts-svg')");
    check(await evaluate("storageTimeline.path.endsWith('/chainlink/Token/supply') && storageTimeline.params.interval === '6h' && storageTimeline.params.chain === 'polygon'"), 'storage timeline uses contract and range');
    await screenshot('storage');
    await evaluate("document.querySelectorAll('.contract-function')[1].click()");
    await until("!!document.querySelector('.contract-argument')");
    check(await evaluate("storageReads.length === 2"), 'mapping waits for a key');
    await evaluate(`var keyField=document.querySelector('.contract-argument'); keyField.value='0x'+'3'.repeat(40); keyField.dispatchEvent(new Event('input',{bubbles:true})); document.querySelector('.contract-read-form').requestSubmit()`);
    await until("storageReads.length === 3");
    check(await evaluate("storageReads[2].endsWith('/balances[0x'+'3'.repeat(40)+']')"), 'mapping key passed to storage reader');
    await evaluate("document.querySelector('.timeline-refresh').click()");
    await until("storageTimeline.path.endsWith('/balances[0x'+'3'.repeat(40)+']')");
    check(await evaluate("storageTimeline.params.from && storageTimeline.params.to"), 'mapping timeline reuses the key and date range');
    await evaluate("document.querySelector('.contract-tabs a:first-child').click()");
    await until("!!document.querySelector('.contract-function[title*=balanceOf]')");
    await evaluate("document.querySelector('.contract-tabs a[href*=storage]').click()");
    await until("document.querySelector('.contract-tabs .active').textContent === 'Storage'");
    check(await evaluate("!!document.querySelector('.contract-function[title*=balances]')"), 'storage view survives tab navigation');
    check(errors.length === 0, JSON.stringify(errors));
};

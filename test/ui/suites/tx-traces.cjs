module.exports = async ({ send, evaluate, check, delay, ready, errors, baseUrl, screenshot }) => {
    await send('Runtime.enable');
    await send('Page.addScriptToEvaluateOnNewDocument', { source: `
        const previousFetch = window.fetch;
        const address = '0x' + '1'.repeat(40);
        const tx = { chainId: 1, from: address, to: address, value: '0x0', data: '0x12345678' };
        const abi = { type: 'function', name: 'transfer', inputs: [{name:'value',type:'uint256'}], outputs: [] };
        window.traceRequests = [];
        window.fetch = (input, options) => {
            const url = new URL(input, location.href);
            let result;
            switch (url.pathname) {
                case '/api/config': result = { web3: {eth: {chainId:1}}, blockchainExplorer: {eth:{url:'https://etherscan.io'}} }; break;
                case '/api/intent/trace-test/view': result = {key:'trace-test',tx}; break;
                case '/api/gas/estimate': result = {gas:'45000'}; break;
                case '/api/gas/price': result = {price:'1000000000'}; break;
                case '/api/token/price/ETH': result = {price:2000}; break;
                case '/api/hardhat/trace':
                    window.traceRequests.push(JSON.parse(options.body));
                    return new Promise(resolve => {
                        window.finishTrace = () => resolve(window.traceError
                            ? new Response(JSON.stringify({message:'Trace unavailable'}), {status:500})
                            : new Response(JSON.stringify({
                                call: {type:'CALL',to:address,method:'transfer',args:{value:'1000000'},return:true,abi,failed:false,input:tx.data,
                                    calls: window.singleCall ? [] : [{type:'STATICCALL',to:address,method:'0x12345678',args:null,return:'0xdead',abi:null,failed:true,input:tx.data,calls:[]}]},
                                formatted:'Token.transfer(1000000)'
                            }), {status:200}));
                    });
                default: return previousFetch(input, options);
            }
            return Promise.resolve(new Response(JSON.stringify(result), {status:200}));
        };
    ` });
    await send('Page.navigate', { url: `${baseUrl}/intent/trace-test` });
    await ready();
    const waitFor = async expression => {
        for (let i = 0; i < 80; i++) {
            if (await evaluate(expression)) {
                return;
            }
            await delay(100);
        }
        throw new Error('Timed out: ' + expression);
    };
    await waitFor("!!document.querySelector('.tx-traces-run')");
    check(await evaluate('window.traceRequests.length === 0'), 'traces load on demand');
    await evaluate("document.querySelector('.tx-traces-run').click()");
    await waitFor('!!window.finishTrace');
    check(await evaluate("!!document.querySelector('.tx-traces .ui-spinner')"), 'loading spinner visible');
    check(await evaluate("window.traceRequests[0].chain === 'eth' && window.traceRequests[0].data === '0x12345678'"), 'request includes chain and calldata');
    await evaluate('window.finishTrace()');
    await waitFor("document.querySelectorAll('.tx-traces-call').length === 2");
    check(await evaluate("document.querySelectorAll('.tx-traces-guides')[1].style.width === '16px'"), 'nested call indented');
    check(await evaluate("document.querySelector('.tx-traces').textContent.includes('function transfer(uint256 value)')"), 'full ABI signature shown');
    check(await evaluate("document.querySelector('.tx-traces').textContent.includes('1000000')"), 'decoded arguments shown');
    check(await evaluate("document.querySelectorAll('.tx-traces-call')[1].querySelector('[aria-label=Failed]') !== null"), 'failed child remains visible');
    check(await evaluate("document.querySelector('.tx-traces-call').getBoundingClientRect().height === 30"), 'compact 30px rows');
    check(await evaluate("document.querySelector('.tx-traces-gas').textContent === '—'"), 'missing gas remains unavailable');
    await evaluate("document.querySelectorAll('.tx-traces-call')[1].click()");
    check(await evaluate("document.querySelector('.tx-traces-inspector').textContent.includes('Call reverted') && document.querySelector('.tx-traces-inspector').textContent.includes('0xdead')"), 'selected call updates inspector');
    await evaluate("document.querySelector('.tx-traces-toggle').click()");
    check(await evaluate("getComputedStyle(document.querySelectorAll('.tx-traces-call')[1]).display === 'none'"), 'collapse hides children');
    await evaluate("document.querySelector('.tx-traces-call-name strong').click()");
    check(await evaluate("getComputedStyle(document.querySelectorAll('.tx-traces-call')[1]).display !== 'none' && document.querySelector('.tx-traces-call').classList.contains('is-selected')"), 'call name toggles once and selects row');
    await evaluate("[...document.querySelectorAll('.tx-traces-tools button')].find(x => x.textContent === 'Expand all').click()");
    check(await evaluate("getComputedStyle(document.querySelectorAll('.tx-traces-call')[1]).display !== 'none'"), 'expand reveals children');
    await evaluate("var search = document.querySelector('.tx-traces-tools input'); search.value = 'no-such-call'; search.dispatchEvent(new Event('input', {bubbles:true}))");
    check(await evaluate("document.querySelector('.tx-traces-tree').textContent.includes('No matching calls') && [...document.querySelectorAll('.tx-traces-call')].every(x => getComputedStyle(x).display === 'none')"), 'empty filter result');
    await evaluate("var search = document.querySelector('.tx-traces-tools input'); search.value = '0x12345678'; search.dispatchEvent(new Event('input', {bubbles:true}))");
    check(await evaluate("[...document.querySelectorAll('.tx-traces-call')].every(x => getComputedStyle(x).display !== 'none') && document.querySelector('.tx-traces-call').classList.contains('is-ancestor')"), 'search retains ancestors');
    await evaluate("var search = document.querySelector('.tx-traces-tools input'); search.value = ''; search.dispatchEvent(new Event('input', {bubbles:true})); document.querySelector('.tx-traces-tools button').click()");
    check(await evaluate("document.querySelector('.tx-traces-tools button').getAttribute('aria-pressed') === 'true' && document.querySelector('.tx-traces-call').classList.contains('is-ancestor')"), 'failed filter retains successful parent');
    await evaluate("document.querySelector('.tx-traces-tools button').click(); document.querySelector('.tx-traces-tree').focus()");
    await send('Input.dispatchKeyEvent', {type:'keyDown', key:'ArrowDown', code:'ArrowDown', windowsVirtualKeyCode:40});
    check(await evaluate("document.querySelectorAll('.tx-traces-call')[1].classList.contains('is-selected')"), 'keyboard selects next call');
    await evaluate("document.querySelectorAll('.tx-traces-tabs button')[1].click()");
    check(await evaluate("document.querySelector('.tx-traces-output').textContent.includes('Token.transfer')"), 'formatted trace tab');
    await evaluate("document.querySelectorAll('.tx-traces-tabs button')[2].click()");
    check(await evaluate("JSON.parse(document.querySelectorAll('.tx-traces-output')[1].textContent).call.method === 'transfer'"), 'JSON tab');
    await evaluate("document.querySelectorAll('.tx-traces-tabs button')[0].click()");
    await screenshot('tx-traces');
    await evaluate("window.singleCall = true; document.querySelector('.tx-traces-run').click(); window.finishTrace()");
    await waitFor("document.querySelectorAll('.tx-traces-call').length === 1");
    check(true, 'rerun replaces call tree');
    await evaluate("window.traceError = true; document.querySelector('.tx-traces-run').click(); window.finishTrace()");
    await waitFor("document.querySelector('.tx-traces').textContent.includes('Trace unavailable')");
    check(await evaluate("document.querySelectorAll('.tx-traces-call').length === 0"), 'error clears stale calls');
    await evaluate("window.traceError = false; document.querySelector('.tx-traces-run').click(); window.finishTrace()");
    await waitFor("document.querySelectorAll('.tx-traces-call').length === 1");
    check(errors.length === 0, JSON.stringify(errors));
};

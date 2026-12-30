module.exports = async ({ send, evaluate, check, delay, ready, baseUrl, screenshot }) => {
    await send('Runtime.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false });
    await send('Page.addScriptToEvaluateOnNewDocument', { source: `
        const previousFetch = window.fetch;
        const address = '0x' + '1'.repeat(40), receiver = '0x' + '2'.repeat(40);
        const word = value => value.replace(/^0x/, '').padStart(64, '0');
        const eventTopic = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';
        const tx = { chainId: 1, from: address, to: address, value: '0x0', data: '0xa9059cbb' + word(receiver) + word('f4240') };
        const log = { address, logIndex: 0, topics: [eventTopic, '0x' + word(address), '0x' + word(receiver)], data: '0x' + word('f4240') };
        const abi = [
            { type: 'function', name: 'transfer', inputs: [{name:'to',type:'address'},{name:'value',type:'uint256'}], outputs: [] },
            { type: 'event', name: 'Transfer', inputs: [{name:'from',type:'address',indexed:true},{name:'to',type:'address',indexed:true},{name:'value',type:'uint256',indexed:false}] }
        ];
        window.abiRequests = [];
        window.fetch = (input, options) => {
            const url = new URL(input, location.href);
            let result;
            switch (url.pathname) {
                case '/api/config': result = { web3: {eth: {chainId:1}}, blockchainExplorer: {eth:{url:'https://etherscan.io'}} }; break;
                case '/api/intents/list': result = [{key:'receipt-test',tx}]; break;
                case '/api/gas/estimate': result = {gas:'45000'}; break;
                case '/api/gas/price': result = {price:'1000000000'}; break;
                case '/api/token/price/ETH': result = {price:2000}; break;
                case '/api/hardhat/simulate': result = {success:true,receipt:{status:1,gasUsed:'45000',effectiveGasPrice:'1000000000',blockNumber:window.nextBlock || 123,transactionHash:'0x'+'a'.repeat(64),logs:[log,{...log,logIndex:1,address:receiver,topics:['0x'+'f'.repeat(64)]}]}}; break;
                case '/api/abi/get':
                    window.abiRequests.push(url.searchParams.get('contracts'));
                    if (url.searchParams.get('contracts').startsWith(receiver)) {
                        return Promise.resolve(new Response(JSON.stringify({message:'Unverified contract'}), {status:200}));
                    }
                    result = {[address]:abi}; break;
                default: return previousFetch(input, options);
            }
            return Promise.resolve(new Response(JSON.stringify(result)));
        };
    ` });
    await send('Page.navigate', { url: baseUrl + '/intent/receipt-test' });
    await ready();
    for (let i = 0; i < 80; i++) {
        if (await evaluate("!!document.querySelector('.intent-simulation-row button')")) { break; }
        await delay(100);
    }
    await evaluate("document.querySelector('.intent-simulation-row button').click()");
    for (let i = 0; i < 100; i++) {
        if (await evaluate("document.querySelector('.tx-receipt')?.textContent.includes('2 emitted / 1 decoded')")) { break; }
        await delay(100);
    }
    check(await evaluate("document.querySelector('.tx-receipt')?.textContent.includes('2 emitted / 1 decoded')"), 'decoded and unknown event counts');
    check(await evaluate("document.querySelector('.tx-receipt').textContent.includes('function transfer(address to, uint256 value)')"), 'full calldata ABI');
    check(await evaluate("document.querySelector('.tx-receipt').textContent.includes('event Transfer(address indexed from, address indexed to, uint256 value)')"), 'full event ABI');
    check(await evaluate("document.querySelectorAll('table.tx-receipt-meta tr').length === 5"), 'receipt summary table');
    check(await evaluate("[...document.querySelectorAll('.tx-receipt-table th')].every(x=>x.textContent !== 'Indexed')"), 'no indexed column');
    check(await evaluate("document.querySelector('.tx-receipt-card > summary').textContent === 'Calldata'"), 'single calldata label');
    check(await evaluate("document.querySelector('.tx-receipt').textContent.includes('1000000')"), 'exact decoded integer');
    check(await evaluate("document.querySelectorAll('.tx-receipt-table .ui-address-link').length === 3"), 'typed address arguments');
    check(await evaluate("window.abiRequests.length === 1 && window.abiRequests[0].includes('0xa9059cbb') && window.abiRequests[0].includes('0xddf252ad')"), 'grouped function selectors and full event topics');
    await screenshot('desktop');
    await evaluate("const input=document.querySelector('.tx-receipt-search'); input.value='does-not-match'; input.dispatchEvent(new Event('input',{bubbles:true}))");
    check(await evaluate("[...document.querySelectorAll('.tx-receipt-card')].filter(x=>getComputedStyle(x).display !== 'none').length === 1"), 'search filters event cards');
    await evaluate("[...document.querySelectorAll('.tx-receipt button')].find(x=>x.textContent==='Raw receipt JSON').click()");
    check(await evaluate("document.querySelector('.tx-receipt-raw').textContent.includes('transactionHash')"), 'raw receipt tab');
    await evaluate("window.nextBlock=124; document.querySelector('.intent-simulation-row button').click()");
    for (let i = 0; i < 80; i++) {
        if (await evaluate("document.querySelector('.tx-receipt')?.textContent.includes('Block #124') && document.querySelector('.tx-receipt')?.textContent.includes('2 emitted / 1 decoded')")) { break; }
        await delay(100);
    }
    check(await evaluate("document.querySelector('.tx-receipt').textContent.includes('Block #124')"), 'rerun replaces receipt');
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: false });
    check(await evaluate('document.documentElement.scrollWidth <= innerWidth'), 'mobile overflow');
    check(await evaluate("document.querySelector('.tx-receipt-table').getBoundingClientRect().width >= 580"), 'mobile argument table stays readable with local scrolling');
    await screenshot('mobile');
};

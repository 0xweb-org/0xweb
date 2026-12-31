module.exports = async ({ send, evaluate, check, delay, ready, errors, baseUrl, screenshot }) => {
    await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 920, deviceScaleFactor: 1, mobile: false });
    await send('Runtime.enable');
    await send('Page.navigate', {url:baseUrl+'/devbook/ui'});
    await ready();
    await evaluate(`
        window.addr = n => '0x' + n.repeat(40);
        window.code = '0x6000';
        const before = window.fetch;
        window.fetch = (url, opts) => {
            const request = new URL(url, location.href);
            if (request.pathname === '/api/c/list') {
                return Promise.resolve(Response.json([{ name: 'Wrapped Ether', platform: 'eth', address: addr('2') }]));
            }
            if (request.pathname === '/api/rpc/eth_getCode') {
                window.codeQuery = url;
                return Promise.resolve(Response.json(window.code));
            }
            return before(url,opts);
        };
        window.one = s => document.querySelector(s.startsWith('.account-picker') ? '.devbook-account-picker ' + s : s);
        window.fill = (s,v) => {
            const el = one(s);
            el.value = v;
            el.dispatchEvent(new Event(el.tagName==='SELECT'?'change':'input',{bubbles:true}));
        };
    `);
    const click = async s => {
        await evaluate(`one('${s}').click()`);
        await delay(120);
    };
    await evaluate("one('.account-picker-trigger').scrollIntoView({block:'center'})");
    await click('.account-picker-trigger');
    await click('.account-picker-tabs button:nth-child(2)');
    check(await evaluate("one('.account-picker-option').innerText.includes('Wrapped Ether')"),'installed contracts');
    await evaluate("fill('.account-picker-search input','xyz')");
    await delay(100);
    check(await evaluate("one('.account-picker-menu').innerText.includes('No matching')"),'search');
    await evaluate("fill('.account-picker-search input','wrapped')");
    await click('.account-picker-option');
    check(await evaluate("one('.devbook-account-picker p').textContent===addr('2')"),'picker dualbind');
    await click('.account-picker-trigger');
    check(await evaluate("one('.account-picker-search input').value === addr('2') && one('.account-picker-footer button').innerText === 'Use address'"), 'unsaved address prefilled');
    await evaluate("fill('.account-picker-search input',addr('3'))");
    await click('.account-picker-footer button');
    check(await evaluate("one('.devbook-account-picker p').textContent===addr('3')"),'plain address');
    await click('.account-picker-trigger');
    check(await evaluate("one('.account-picker-search input').value === addr('3')"), 'recent custom address prefilled');
    await click('.account-picker-tabs button:last-child');
    check(await evaluate("one('.account-picker-search input').value === ''"), 'clear custom input on tab change');
    check(await evaluate("one('.account-picker-results').innerText.includes('Custom address')"),'recent address');
    await screenshot('picker');
    await click('.account-picker-footer button:last-child');
    for (let i=0;i<60 && !await evaluate("!!one('.account-form')");i++) {
        await delay(100);
    }
    await delay(120);
    check(await evaluate("location.pathname==='/address-book'"),'open address book');
    await click('.accounts-page .page-heading button');
    check(await evaluate("location.pathname==='/address-book' && one('.accounts-page dialog').open"),'open new account');
    const fillAccount = async (name,n,type) => {
        await evaluate(`fill('[name=name]','${name}');fill('[name=address]',addr('${n}'));fill('[name=type]','${type}')`);
        await delay(80);
    };
    await fillAccount('Wallet','1','eoa');
    await click('.account-form button[type=submit]');
    check(await evaluate("one('.account-list').innerText.includes('Wallet')"),'EOA added');
    await click('.accounts-page .page-heading button');
    await fillAccount('Treasury Safe','4','safe');
    await click('.account-form button[type=submit]');
    check(await evaluate("one('.account-form').innerText.includes('operator') && !window.codeQuery"), 'operator required');
    await click('.account-form .account-picker-trigger');
    check(await evaluate("!one('.account-form .account-picker-footer') && one('.account-form .account-picker-option').innerText.includes('Wallet')"),'only saved operators');
    await click('.account-form .account-picker-option');
    await evaluate("window.code='0x'");
    await click('.account-form button[type=submit]');
    check(await evaluate("one('.account-form').innerText.includes('No contract code') && window.codeQuery.includes('chain=eth')"), 'reject empty code');
    await evaluate("window.code='0x6000'");
    await click('.account-form button[type=submit]');
    check(await evaluate("one('.account-list').innerText.includes('Treasury Safe')"),'Safe added');
    await click('.accounts-page .page-heading button');
    await fillAccount('Treasury Timelock','5','timelock');
    await click('.account-form .account-picker-trigger');
    await screenshot('operator');
    check(await evaluate("one('.account-form .account-picker-trigger').innerText.includes('Select operator')"),'operator reset');
    await click('.account-form .account-picker-trigger');
    await evaluate("fill('[name=platform]','bsc')");
    await click('.account-form .account-picker-trigger');
    check(await evaluate("Array.from(document.querySelectorAll('.account-form .account-picker-option'),x=>x.innerText).join(',').includes('Wallet') && !one('.account-form .account-picker-results').innerText.includes('Safe')"),'cross-chain EOA only');
    await click('.account-form .account-picker-trigger');
    await evaluate("fill('[name=platform]','eth')");
    await click('.account-form .account-picker-trigger');
    await click('.account-form .account-picker-option:last-of-type');
    await click('.account-form button[type=submit]');
    check(await evaluate("JSON.parse(localStorage['0xweb/accounts'])[2].operatorId==='eth:'+addr('4')"),'nested operator');
    await click('.accounts-page .page-heading button');
    await fillAccount('Example token','6','token');
    await evaluate("fill('[name=symbol]','EXT');fill('[name=decimals]','0')");
    await click('.account-form button[type=submit]');
    check(await evaluate("JSON.parse(localStorage['0xweb/accounts'])[3].decimals===0"),'zero decimals');
    await click('.accounts-page .page-heading button');
    await fillAccount('Zodiac module', '7', 'zodiac');
    await evaluate("fill('[name=platform]', 'bsc')");
    await click('.account-form .account-picker-trigger');
    await click('.account-form .account-picker-option');
    await click('.account-form button[type=submit]');
    const book = await evaluate("JSON.parse(localStorage['0xweb/accounts'])");
    check(!book[0].platform && book[4].platform === 'bsc' && book[4].operatorId === book[1].operatorId, 'same EOA on both chains');
    check(await evaluate("window.codeQuery.includes('chain=bsc')"), 'check bytecode on BSC');
    await screenshot('book');
    await evaluate("fill('.accounts-page input[type=search]','safe')");
    check(await evaluate("document.querySelectorAll('.account-list tbody tr').length===1"), 'filter address book');
    await evaluate("fill('.accounts-page input[type=search]','')");
    await click('.account-list tbody tr:first-child button.ui-button');
    await click('.account-list tbody tr:first-child button.ui-button-danger');
    check(await evaluate("one('.accounts-page').innerText.includes('still used as an operator')"),'protect operators');
    await send('Page.addScriptToEvaluateOnNewDocument', {
        source: `localStorage.setItem('0xweb/accounts', ${JSON.stringify(JSON.stringify(book))})`
    });
    await send('Page.navigate', { url: baseUrl + '/address-book' });
    await ready();
    check(await evaluate("document.querySelectorAll('.account-list tbody tr').length === 5"), 'direct address book route with stored accounts');
    for (const width of [820, 375]) {
        await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false });
        await screenshot('book-' + width);
        check(await evaluate("[...document.querySelectorAll('.account-list tr')].every(row => row.scrollWidth <= row.clientWidth && row.getBoundingClientRect().right <= innerWidth)"), 'account rows fit at ' + width);
    }
    check(errors.length === 0, JSON.stringify(errors));
};

module.exports = async ({ send, evaluate, check, delay, ready, errors, baseUrl }) => {
    await send('Page.addScriptToEvaluateOnNewDocument', { source: `
        const previous = window.fetch;
        window.addr = n => '0x' + n.repeat(40);
        window.recent = () => JSON.parse(localStorage.getItem('0xweb/accounts/recent'));
        localStorage.setItem('0xweb/accounts', JSON.stringify([
            { name: 'Treasury', type: 'safe', address: addr('1'), platform: 'bsc' },
            { name: 'Owner', type: 'eoa', address: addr('3') }
        ]));
        localStorage.setItem('0xweb/accounts/recent', JSON.stringify(Array.from({ length: 10 }, (_, i) =>
            ({ name: 'Vault ' + i, type: 'contract', platform: 'eth', address: addr(String(i)) }))));
        window.abiRequests = [];
        window.fetch = async (input, options) => {
            const url = new URL(input, location.href);
            const path = url.pathname;
            if (path.startsWith('/api/abi/') || path.startsWith('/api/c/info/')) {
                abiRequests.push(path);
            }
            if (path === '/api/rpc/eth_getCode') {
                window.codeQuery = url.search;
                return Response.json('0x6000');
            }
            if (path === '/api/abi/standards') {
                return Response.json([
                    { id: 'ERC20', name: 'ERC20', description: 'Fungible tokens' },
                    { id: 'ERC4626', name: 'ERC4626', description: 'Vault shares' }
                ]);
            }
            if (path === '/api/abi/standard/ERC4626') {
                return Response.json({ id: 'ERC4626', abi: [
                    { type: 'function', name: 'convertToShares', inputs: [{name:'assets', type:'uint256'}], outputs:[{type:'uint256'}], stateMutability:'view' }
                ] });
            }
            if (path === '/api/intent-templates') {
                return Response.json([]);
            }
            if (url.pathname === '/api/c/list') {
                return Response.json([{ platform: 'eth', name: 'TestToken', address: addr('a') }]);
            }
            if (url.pathname === '/api/abi/get') {
                const address = url.searchParams.get('contracts');
                if (address === addr('c')) {
                    return Response.json({ [address]: [] });
                }
                if (address === addr('d')) {
                    return Response.json({ error: 'Request timed out' }, {status: 503});
                }
                return Response.json({ [address]: [
                    { type: 'function', name: 'balanceOf', inputs: [{name:'owner', type:'address'}], outputs:[{type:'uint256'}], stateMutability:'view' },
                    ...['symbol','name'].map(name => ({type:'function', name, inputs:[], outputs:[{type:'string'}], stateMutability:'view'}))
                ] });
            }
            if (url.pathname.startsWith('/api/c/info/')) {
                return Response.json({ contractName: 'Vault', files: [] });
            }
            if (url.pathname.startsWith('/api/c/read/')) {
                return Response.json(url.pathname.includes('symbol') ? '' : 'My Token');
            }
            return previous(input, options);
        };
        window.tab = i => document.querySelectorAll('.contracts-tabs button')[i].click();
        window.rows = () => document.querySelector('.contracts-page').innerText;
        window.typeQuery = str => {
            const input = document.querySelector('.contracts-open input');
            input.value = str;
            input.dispatchEvent(new Event('input',{bubbles:true}));
        };
    ` });
    const until = async expression => {
        for (let i = 0; i < 80; i++) {
            if (await evaluate(expression)) {
                return;
            }
            await delay(100);
        }
        throw new Error(expression + ' ' + JSON.stringify(errors) + ' ' + await evaluate('document.body.innerText.slice(-400)'));
    };
    await send('Page.navigate', { url: baseUrl + '/contracts' });
    await ready();
    await until("rows().includes('TestToken')");
    await evaluate("tab(1)");
    await until("rows().includes('Treasury') && !rows().includes('TestToken')");
    await evaluate("tab(2)");
    await until("rows().includes('Vault 9') && !rows().includes('Treasury')");
    await evaluate(`const book = JSON.parse(localStorage.getItem('0xweb/accounts'));
        book[0].name = 'Treasury Safe';
        localStorage.setItem('0xweb/accounts', JSON.stringify(book));
        tab(1)`);
    check(await evaluate("rows().includes('Treasury Safe')"), 'cached address book refreshes on activation');
    await evaluate("typeQuery('VAULT')");
    await until("rows().includes('Vault 9')");
    await evaluate("typeQuery('0xaaaa')");
    await until("rows().includes('TestToken')");
    await evaluate("typeQuery('owner')");
    await until("rows().includes('Owner')");
    await evaluate("typeQuery('')");
    check(await evaluate("rows().includes('Treasury')"), 'clearing search restores tab');
    await evaluate("typeQuery('bad');document.querySelector('.contracts-open').requestSubmit()");
    await until("rows().includes('valid 20-byte')");
    await evaluate(`typeQuery(addr('b'));
        const select = document.querySelector('.contracts-open select');
        select.value = 'bsc';
        select.dispatchEvent(new Event('change', {bubbles:true}));
        document.querySelector('.contracts-open button[type=submit]').click()`);
    await until("location.pathname === '/contract/' + addr('b') && new URLSearchParams(location.search).get('chain') === 'bsc'");
    await until("recent()[0].name === 'My Token'");
    check(await evaluate("recent().length === 11 && recent()[0].platform === 'bsc'"), 'recent list retains older entries and reads name after empty symbol');
    await evaluate("ruta.navigate('/contracts'); void 0");
    await until("!!document.querySelector('.contracts-open')?.offsetWidth");
    await evaluate("tab(2)");
    await until("rows().includes('My Token')");
    check(await evaluate("[...document.querySelectorAll('.contracts-page tbody a')].find(a => a.offsetWidth).getAttribute('href') === '/contract/' + addr('b') + '?chain=bsc'"), 'recent opens by address on the resolved chain');
    await evaluate(`window.firstRecent = () => document.querySelector('.recent-contracts tbody tr');
        window.accountBook = () => JSON.parse(localStorage.getItem('0xweb/accounts'));
        firstRecent().querySelector('.ui-button-secondary').click()`);
    await until("!!document.querySelector('.recent-contracts dialog[open]')");
    check(await evaluate(`(() => {
        const fields = document.querySelector('.recent-contracts form').elements;
        return fields.name.value === 'My Token' && fields.address.value === addr('b')
            && fields.type.value === 'contract' && fields.platform.value === 'bsc';
    })()`), 'Add opens the address book dialog with the recent contract and network');
    await evaluate("document.querySelector('.recent-contracts form').requestSubmit()");
    await until("accountBook().length === 3 && !document.querySelector('.recent-contracts dialog[open]')");
    check(await evaluate("codeQuery.includes('chain=bsc') && !firstRecent().innerText.includes('Add')"), 'saved contract is validated and cannot be added twice');
    await evaluate("firstRecent().querySelector('.ui-button-danger-secondary').click()");
    check(await evaluate("recent().length === 10 && !rows().includes('My Token') && accountBook()[2].address === addr('b')"), 'Remove clears only the recent entry');
    await evaluate(`for (let i = 0; i < 10; i++) {
        firstRecent().querySelector('.ui-button-danger-secondary').click();
    }`);
    check(await evaluate("!recent().length && rows().includes('No recently opened contracts.')"), 'removing the final recent contract shows the empty state');
    await evaluate("tab(1)");
    await until("rows().includes('My Token')");
    check(await evaluate("!abiRequests.includes('/api/abi/standards')"), 'normal lookup skips the standards list');
    await evaluate("abiRequests.length = 0; typeQuery(addr('a')); tab(3)");
    await until("rows().includes('Vault shares')");
    check(await evaluate("document.querySelector('.contracts-open input').value === addr('a')"), 'standard tab preserves the typed address');
    await evaluate(`const filter = document.querySelector('.standard-abis input');
        filter.value = 'vault';
        filter.dispatchEvent(new Event('input',{bubbles:true}))`);
    await until("rows().includes('Vault shares') && !rows().includes('Fungible tokens')");
    await evaluate("typeQuery(''); document.querySelector('.standard-abi button').click()");
    check(await evaluate("rows().includes('valid 20-byte') && location.pathname === '/contracts'"), 'standard requires a valid address');
    await evaluate("typeQuery(addr('a')); document.querySelector('.standard-abi button').click()");
    await until("location.pathname === '/contract/' + addr('a') && location.search.includes('abi=ERC4626') && document.body.innerText.includes('convertToShares')");
    check(await evaluate("document.querySelector('.contract-standard').innerText.includes('ERC4626') && [...document.querySelectorAll('.contract-tabs a')].every(a => a.search.includes('abi=ERC4626'))"), 'standard is visible and preserved across tabs');
    await evaluate("document.querySelector('.contract-tabs a[href*=intents]').click()");
    await until("location.pathname.endsWith('/intents') && document.body.innerText.includes('No templates match')");
    check(await evaluate("abiRequests.join(',') === '/api/abi/standards,/api/abi/standard/ERC4626'"), 'standard lookup skips explorer and shares the selected ABI');
    await evaluate("ruta.navigate('/contract/' + addr('c') + '?chain=bsc'); void 0");
    await until("document.body.innerText.includes('Choose standard ABI')");
    await evaluate("document.querySelector('.contract-shell .ui-panel-status button').click()");
    await until("document.querySelector('.contract-shell .standard-abis')?.innerText.includes('Vault shares')");
    await evaluate("document.querySelectorAll('.contract-shell .standard-abi button')[1].click()");
    await until("location.search.includes('abi=ERC4626') && document.body.innerText.includes('convertToShares')");
    check(await evaluate("location.search.includes('chain=bsc') && location.pathname.endsWith(addr('c'))"), 'manual fallback preserves chain and address');
    await evaluate("ruta.navigate('/contract/' + addr('d') + '?chain=bsc'); void 0");
    await until("document.body.innerText.includes('Request timed out')");
    check(await evaluate("!document.body.innerText.includes('Choose standard ABI')"), 'transport failures do not suggest an ABI');
    check(!errors.length, JSON.stringify(errors));
};

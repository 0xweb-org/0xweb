module.exports = async ({ send, evaluate, check, delay, ready, errors, baseUrl, screenshot }) => {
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
        window.listRequests = 0;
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
            if (path === '/api/actions') {
                return Response.json(${JSON.stringify(require('../../../data/actions.json'))});
            }
            if (path === '/api/apps') {
                return Response.json(${JSON.stringify(require('../../../data/apps.json').map(app => ({...app, actions:[]})))});
            }
            if (url.pathname === '/api/c/list') {
                window.listRequests++;
                return Response.json([
                    { platform: 'eth', name: 'TestToken', address: addr('a') },
                    { platform: 'polygon', name: 'PolygonToken', address: addr('2') },
                    { platform: 'base', name: 'BaseToken', address: addr('4') },
                    { platform: 'hardhat', name: 'Counter', address: addr('5') }
                ]);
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
    await evaluate("window.counts = () => [...document.querySelectorAll('.contracts-tabs .tab-count')].map(el => el.textContent).join(',')");
    await until("counts() === '4,1,10,2,15,1'");
    check(await evaluate("abiRequests.join(',') === '/api/abi/standards'"), 'all counts load before opening any other tab');
    for (const width of [1366, 768, 375]) {
        await send('Emulation.setDeviceMetricsOverride', { width, height: 800, deviceScaleFactor: 1, mobile: false });
        await delay(300);
        await screenshot('installed-' + width);
        check(await evaluate('document.documentElement.scrollWidth <= innerWidth'), 'fits ' + width + 'px viewport');
    }
    check(await evaluate(`(() => {
        const rect = selector => document.querySelector(selector).getBoundingClientRect();
        const chain = rect('.contracts-open select');
        return rect('.contracts-open input').bottom <= chain.top
            && chain.right <= rect('.contracts-open button[type=submit]').left
            && rect('.contract-network').height < 40
            && rect('.contract-meta code').height <= 16
            && rect('.contract-identity').top >= rect('.contract-actions').bottom;
    })()`), 'mobile controls and contract details occupy separate rows');
    await send('Emulation.setDeviceMetricsOverride', { width: 1366, height: 800, deviceScaleFactor: 1, mobile: false });
    await delay(300);
    check(await evaluate(`['eth', 'polygon', 'dot', 'hardhat'].every((name, i) =>
        document.querySelectorAll('.contract-network .ui-chain-icon')[i].querySelector('.' + name).getBoundingClientRect().width > 0
    )`), 'network logos and fallback dots render in contract rows');
    const point = await evaluate(`(() => {
        const rect = document.querySelector('.row-chevron').getBoundingClientRect();
        return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
    })()`);
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', ...point });
    await delay(250);
    check(await evaluate(`document.elementFromPoint(${point.x}, ${point.y}).closest('a')?.pathname === '/c/TestToken'
        && getComputedStyle(document.querySelector('.row-chevron')).transform !== 'none'`), 'hover highlights the clickable row chevron');
    check(await evaluate(`[...document.querySelectorAll('.contract-actions .ui-address-link-action')].filter(el => el.offsetWidth).every(el => {
        const rect = el.getBoundingClientRect();
        return el.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2));
    })`), 'copy and explorer controls are above the row link');
    check(await evaluate(`document.querySelector('.contract-actions a')?.hostname === 'etherscan.io'
        && !document.querySelector('.contracts-list tbody tr:last-child .contract-actions a')`), 'Hardhat has no mainnet explorer action');
    await evaluate("tab(1)");
    await until("rows().includes('Treasury') && !rows().includes('TestToken')");
    await evaluate("tab(2)");
    await until("rows().includes('Vault 9') && !rows().includes('Treasury')");
    await delay(300);
    check(await evaluate(`(() => {
        const indicator = document.querySelector('.tab-indicator').getBoundingClientRect();
        const active = document.querySelector('.contracts-tabs [aria-pressed=true]').getBoundingClientRect();
        return indicator.width > 0 && Math.abs(indicator.left - active.left) < 1 && Math.abs(indicator.width - active.width) < 1;
    })()`), 'indicator moves and resizes to the active tab');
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
    check(await evaluate("listRequests === 1"), 'search reuses the installed contracts request');
    await evaluate("typeQuery('bad');document.querySelector('.contracts-open').requestSubmit()");
    await until("rows().includes('valid 20-byte')");
    await evaluate(`typeQuery(addr('b'));
        const select = document.querySelector('.contracts-open select');
        select.value = 'bsc';
        select.dispatchEvent(new Event('change', {bubbles:true}));
        document.querySelector('.contracts-open button[type=submit]').click()`);
    await until("location.pathname === '/c/' + addr('b') && new URLSearchParams(location.search).get('chain') === 'bsc'");
    await until("recent()[0].name === 'My Token'");
    check(await evaluate("recent().length === 11 && recent()[0].platform === 'bsc'"), 'recent list retains older entries and reads name after empty symbol');
    await evaluate("ruta.navigate('/contracts'); void 0");
    await until("!!document.querySelector('.contracts-open')?.offsetWidth");
    await until("counts() === '4,1,11,2,15,1'");
    await evaluate("tab(2)");
    await until("rows().includes('My Token')");
    check(await evaluate("[...document.querySelectorAll('.contracts-page tbody a')].find(a => a.offsetWidth).getAttribute('href') === '/c/' + addr('b') + '?chain=bsc'"), 'recent opens by address on the resolved chain');
    await evaluate(`const searchField = document.querySelector('.contracts-open input');
        searchField.focus();
        window.focusStyle = el => {
            const style = getComputedStyle(el);
            return [style.borderColor, style.boxShadow, style.outlineColor].join('|');
        };
        window.searchFocus = focusStyle(searchField);`);
    await evaluate(`window.firstRecent = () => document.querySelector('.recent-contracts tbody tr');
        window.accountBook = () => JSON.parse(localStorage.getItem('0xweb/accounts'));
        firstRecent().querySelector('.ui-button-secondary').click()`);
    await until("!!document.querySelector('.recent-contracts dialog[open]')");
    check(await evaluate(`(() => {
        const fields = document.querySelector('.recent-contracts form').elements;
        fields.name.focus();
        return focusStyle(fields.name) === searchFocus && searchFocus.includes('0px 0px 0px 3px')
            && fields.name.value === 'My Token' && fields.address.value === addr('b')
            && fields.type.value === 'contract' && fields.platform.value === 'bsc';
    })()`), 'Add opens the address book dialog with the recent contract and network');
    await evaluate("document.querySelector('.recent-contracts form').requestSubmit()");
    await until("accountBook().length === 3 && !document.querySelector('.recent-contracts dialog[open]')");
    check(await evaluate("counts() === '4,2,11,2,15,1'"), 'saving a recent account updates the inactive address book count');
    check(await evaluate("codeQuery.includes('chain=bsc') && !firstRecent().querySelector('.ui-button-secondary')"), 'saved contract is validated and cannot be added twice');
    await evaluate("firstRecent().querySelector('.ui-button-danger-secondary').click()");
    check(await evaluate("recent().length === 10 && !rows().includes('My Token') && accountBook()[2].address === addr('b')"), 'Remove clears only the recent entry');
    await evaluate(`for (let i = 0; i < 10; i++) {
        firstRecent().querySelector('.ui-button-danger-secondary').click();
    }`);
    check(await evaluate("!recent().length && rows().includes('No recently opened contracts.')"), 'removing the final recent contract shows the empty state');
    await evaluate("tab(1)");
    await until("rows().includes('My Token')");
    check(await evaluate("counts() === '4,2,0,2,15,1'"), 'counts reflect saved and removed recent accounts');
    await evaluate("abiRequests.length = 0; typeQuery(addr('a')); tab(3)");
    await until("rows().includes('Vault shares')");
    await delay(300);
    await screenshot('standards');
    check(await evaluate("!!document.querySelector('.contracts-network .ui-chain-icon[data-chain=bsc] .dot')?.getBoundingClientRect().width"), 'network icon follows the selected chain');
    check(await evaluate("document.querySelector('.contracts-open input').value === addr('a')"), 'standard tab preserves the typed address');
    await evaluate(`const filter = document.querySelector('.standard-abis input');
        filter.value = 'vault';
        filter.dispatchEvent(new Event('input',{bubbles:true}))`);
    await until("rows().includes('Vault shares') && !rows().includes('Fungible tokens')");
    await evaluate("typeQuery(''); document.querySelector('.standard-abi button').click()");
    check(await evaluate("rows().includes('valid 20-byte') && location.pathname === '/contracts'"), 'standard requires a valid address');
    await evaluate("typeQuery(addr('a')); document.querySelector('.standard-abi button').click()");
    await until("location.pathname === '/c/' + addr('a') && location.search.includes('abi=ERC4626') && document.body.innerText.includes('convertToShares')");
    check(await evaluate("document.querySelector('.contract-standard').innerText.includes('ERC4626') && [...document.querySelectorAll('.contract-tabs a')].every(a => a.search.includes('abi=ERC4626'))"), 'standard is visible and preserved across tabs');
    await evaluate("document.querySelector('.contract-tabs a[href*=actions]').click()");
    await until("location.pathname.endsWith('/actions') && document.body.innerText.includes('No actions match')");
    check(await evaluate("abiRequests.join(',') === '/api/abi/standard/ERC4626'"), 'standard lookup skips explorer and shares the selected ABI');
    await evaluate("ruta.navigate('/c/' + addr('c') + '?chain=bsc'); void 0");
    await until("document.body.innerText.includes('Choose standard ABI')");
    await evaluate("document.querySelector('.contract-shell .ui-panel-status button').click()");
    await until("document.querySelector('.contract-shell .standard-abis')?.innerText.includes('Vault shares')");
    await evaluate("document.querySelectorAll('.contract-shell .standard-abi button')[1].click()");
    await until("location.search.includes('abi=ERC4626') && document.body.innerText.includes('convertToShares')");
    check(await evaluate("location.search.includes('chain=bsc') && location.pathname.endsWith(addr('c'))"), 'manual fallback preserves chain and address');
    check(await evaluate("abiRequests.filter(path => path.startsWith('/api/abi/standard')).join(',') === '/api/abi/standard/ERC4626'"), 'fallback reuses the cached catalog and standard across contracts');
    await evaluate("ruta.navigate('/c/' + addr('d') + '?chain=bsc'); void 0");
    await until("document.body.innerText.includes('Request timed out')");
    check(await evaluate("!document.body.innerText.includes('Choose standard ABI')"), 'transport failures do not suggest an ABI');
    await evaluate("ruta.navigate('/contracts'); void 0");
    await until("!!document.querySelector('.contracts-tabs')");
    await evaluate("typeQuery(addr('b')); tab(4)");
    await until("rows().includes('ERC4626 / Withdraw')");
    await evaluate("Array.from(document.querySelectorAll('.standard-abi')).find(row => row.innerText.includes('ERC4626 / Withdraw')).querySelector('button').click()");
    await until("document.querySelector('.catalog-error')?.innerText.includes('withdraw(uint256,address,address) (missing)')");
    check(await evaluate("location.pathname === '/c/' + addr('b') + '/actions' && location.search === '?chain=bsc&action=erc4626.withdraw' && !document.querySelector('.action-form')"), 'exact action opens with selected chain and reports missing functions');
    await evaluate("ruta.navigate('/contracts'); void 0");
    await until("!!document.querySelector('.contracts-tabs')");
    await evaluate("tab(5); typeQuery(addr('b'))");
    await until("rows().includes('OpenZeppelin TimelockController')");
    await evaluate("Array.from(document.querySelectorAll('.contracts-page .standard-abi')).find(row => row.getClientRects().length && row.innerText.includes('Timelock')).querySelector('button').click()");
    await until("document.querySelector('.catalog-error')?.innerText.includes('getTimestamp(bytes32) (missing)')");
    check(await evaluate("location.pathname === '/c/' + addr('b') + '/apps' && location.search === '?chain=bsc&app=timelock' && document.body.innerText.includes('Missing events')"), 'incompatible app reports missing event requirements');
    await evaluate("ruta.navigate('/c/' + addr('c') + '/actions?chain=eth&action=erc7540.setOperator'); void 0");
    await until("!!document.querySelector('.action-form') && document.body.innerText.includes('Unverified ABI')");
    check(await evaluate("!document.querySelector('.catalog-error') && document.querySelector('.contract-function.active').innerText.toLowerCase().includes('set operator')"), 'no default ABI still opens the exact action');
    check(!errors.length, JSON.stringify(errors));
};

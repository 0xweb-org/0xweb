module.exports = async ({ send, evaluate, check, delay, ready, errors, baseUrl, screenshot }) => {
    await send('Page.addScriptToEvaluateOnNewDocument', { source: `
        const previous = window.fetch;
        const vault = '0x' + '1'.repeat(40);
        const asset = '0x' + '2'.repeat(40);
        window.catalogRequests = [];
        window.fetch = (input, options) => {
            const url = new URL(input, location.href);
            const path = decodeURIComponent(url.pathname);
            if (['/api/actions', '/api/apps', '/api/c/abi/Vault'].includes(path)) {
                catalogRequests.push(path);
            }
            if (path === '/api/apps') {
                return Promise.resolve(Response.json([]));
            }
            if (path === '/api/actions') {
                return Promise.resolve(Response.json(${JSON.stringify(require('../../../data/actions.json'))}));
            }
            if (path === '/api/config') {
                return Promise.resolve(Response.json({web3:{eth:{chainId:1,endpoints:[{url:'https://rpc.test.invalid'}]}}}));
            }
            if (path === '/api/c/list') {
                return Promise.resolve(Response.json([{name:'Vault',address:vault,platform:'eth'}, {name:'Token',address:asset,platform:'eth'}]));
            }
            if (path.startsWith('/api/c/info/')) {
                return Promise.resolve(Response.json({files:[]}));
            }
            if (path === '/api/c/abi/Token') {
                return Promise.resolve(Response.json([
                    {type:'function', name:'approve', inputs:[{type:'address'}, {type:'uint256'}], outputs:[{type:'bool'}], stateMutability:'nonpayable'},
                    {type:'function', name:'allowance', inputs:[{type:'address'}, {type:'address'}], outputs:[{type:'uint256'}], stateMutability:'view'},
                    {type:'function', name:'transfer', inputs:[{type:'address'}, {type:'uint256'}], outputs:[{type:'bool'}], stateMutability:'nonpayable'},
                    {type:'function', name:'balanceOf', inputs:[{type:'address'}], outputs:[{type:'uint256'}], stateMutability:'view'},
                    {type:'function', name:'decimals', inputs:[], outputs:[{type:'uint8'}], stateMutability:'view'}
                ]));
            }
            if (path === '/api/c/abi/Vault') {
                const abi = ['asset','decimals','deposit','mint','previewMint','previewDeposit','previewWithdraw','previewRedeem','withdraw','redeem'].map(name => ({
                    type:'function', name, inputs: ({
                        asset:[], decimals:[], deposit:['uint256','address'], mint:['uint256','address'],
                        previewMint:['uint256'], previewDeposit:['uint256'], previewWithdraw:['uint256'], previewRedeem:['uint256'], withdraw:['uint256','address','address'], redeem:['uint256','address','address']
                    })[name].map(type => ({type})), outputs:[{type:name === 'asset' ? 'address' : name === 'decimals' ? 'uint8' : 'uint256'}],
                    stateMutability:['asset','decimals'].includes(name) || name.startsWith('preview') ? 'view' : 'nonpayable'
                }));
                if (location.search.includes('asyncRedeem')) {
                    const methods = {
                        share: [], requestRedeem: ['uint256','address','address'],
                        pendingRedeemRequest: ['uint256','address'], claimableRedeemRequest: ['uint256','address'],
                        convertToAssets: ['uint256'], maxRedeem: ['address']
                    };
                    for (const [name, types] of Object.entries(methods)) {
                        abi.push({ type:'function', name, inputs:types.map(type => ({type})), outputs:[{type:name === 'share' ? 'address' : 'uint256'}] });
                    }
                }
                return Promise.resolve(Response.json(abi));
            }
            if (path.startsWith('/api/c/read/')) {
                throw new Error('Action reads must use browser RPC');
            }
            // The browser config can also include dequanto's default RPC endpoints.
            if (options?.body?.includes?.('"jsonrpc"')) {
                const request = JSON.parse(options.body);
                const respond = ({id, method, params}) => {
                    const reply = result => ({jsonrpc:'2.0', id, result});
                    if (method === 'eth_chainId') {
                        return reply('0x1');
                    }
                    if (method === 'eth_blockNumber') {
                        return reply('0x100');
                    }
                    const {to, data} = params[0];
                    const selector = data.slice(0, 10);
                    if (selector === '0xdd62ed3e') {
                        window.allowanceArgs = ['0x' + data.slice(34, 74), '0x' + data.slice(98, 138)];
                    }
                    if (selector === '0x70a08231') {
                        window.balanceOwner = '0x' + data.slice(34, 74);
                    }
                    const result = {
                        '0x38d52e0f': asset,
                        '0xa8d5fd65': vault,
                        '0xf5a23d8d': selector === '0xf5a23d8d' ? BigInt('0x' + data.slice(10, 74)) * 10n ** 18n : 0,
                        '0xeaed1d07': 100n * 10n ** 18n,
                        '0xd905777e': 100n * 10n ** 18n,
                        '0x07a2d13a': 1_025_340_000,
                        '0x313ce567': to === asset ? 6 : 18,
                        '0x70a08231': 12345678,
                        '0xdd62ed3e': 2500000,
                        '0xef8b30f7': '5150000000000000000',
                        '0xb3d7f6b9': 777
                    }[selector];
                    return reply('0x' + BigInt(result).toString(16).padStart(64, '0'));
                };
                return Promise.resolve(Response.json(Array.isArray(request) ? request.map(respond) : respond(request)));
            }
            if (path === '/api/intents/list') {
                return Promise.resolve(Response.json([]));
            }
            if (path.startsWith('/api/gas/') || path.startsWith('/api/token/')) {
                return Promise.resolve(Response.json({}));
            }
            return previous(input, options);
        };
    ` });
    const until = async expression => {
        for (let i = 0; i < 65; i++) {
            if (await evaluate(expression)) {
                return;
            }
            await delay(100);
        }
        throw new Error(expression + ' timed out. ' + await evaluate('document.body.innerText') + JSON.stringify(errors));
    };
    const selectAccount = async () => {
        await evaluate("document.querySelector('.account-picker-trigger').click()");
        await delay(120);
        await evaluate(`
            var search = document.querySelector('.account-picker-search input');
            search.value = vault;
            search.dispatchEvent(new Event('input',{bubbles:true}));
            document.querySelector('.account-picker-footer button').click();
        `);
    };
    const enter = value => evaluate(`var amount = document.querySelector('.action-form .uint-picker input'); amount.value = '${value}'; amount.dispatchEvent(new Event('input',{bubbles:true}));`);
    await send('Page.navigate', {url:baseUrl+'/c/Vault/actions?chain=eth&action=erc4626'});
    await ready();
    await until("document.querySelector('.contract-function.active')?.innerText === 'Deposit'");
    await send('Page.navigate', {url:baseUrl+'/c/Vault/functions'});
    await ready();
    await until("Array.from(document.querySelectorAll('.contract-tabs .tab-count'), el => el.textContent).join() === '4,0'");
    await evaluate("document.querySelector('.contract-tabs a[href*=actions]').click()");
    await until("document.querySelector('.uint-picker-fixed')?.innerText === '6'");
    check(await evaluate("document.querySelector('a.active[href*=\"/c/Vault/actions\"]')?.textContent.trim() === 'Actions4'"), 'active contract Actions tab');
    check(await evaluate("document.querySelectorAll('.contract-function').length === 4"), 'all compatible actions');
    check(await evaluate("catalogRequests.sort().join() === '/api/actions,/api/apps,/api/c/abi/Vault'"), 'tab counters share the ABI and catalog requests with the page');
    const filter = value => evaluate(`
        var input = document.querySelector('.contract-search');
        input.value = ${JSON.stringify(value)};
        input.dispatchEvent(new Event('input', { bubbles: true }));
    `);
    await filter('mint');
    await until("document.querySelector('.contract-function-count')?.innerText === '1' && document.querySelector('.contract-function')?.innerText === 'Mint'");
    await filter('');
    await until("document.querySelector('.contract-function.active')?.innerText === 'Deposit'");
    for (const width of [390, 768, 1366]) {
        await send('Emulation.setDeviceMetricsOverride', { width, height: 800, deviceScaleFactor: 1, mobile: false });
        check(await evaluate(`(() => {
            const list = document.querySelector('.contract-functions').getBoundingClientRect();
            const form = document.querySelector('.action-form').getBoundingClientRect();
            return document.documentElement.scrollWidth <= innerWidth &&
                (innerWidth > 800 ? list.right < form.left : list.bottom < form.top);
        })()`), 'intents fit ' + width + 'px viewport');
    }
    await enter('5.38');
    await until("document.querySelector('.action-form').innerText.includes('5380000')");
    check(await evaluate("document.querySelector('.action-form .ui-button').disabled"), 'sender required before saving');
    await until("document.querySelector('.action-preview')?.innerText.includes('5.15')");
    check(await evaluate("!document.querySelector('.action-preview').innerText.includes('12.345678')"), 'balance waits for sender');
    await selectAccount();
    await until("document.querySelector('.action-preview').innerText.includes('12.345678')");
    check(await evaluate("document.querySelector('.action-preview code[title=\"5150000000000000000\"]').innerText === '5.15'"), 'vault decimals and exact raw tooltip');
    await until("!document.querySelector('.action-form .ui-button').disabled");
    await screenshot('deposit');
    check(await evaluate("amount.value === '5.38'"), 'keeps human amount');
    await enter('1.0000001');
    await delay(350);
    check(await evaluate("document.querySelector('.action-form .ui-button')?.disabled && !document.body.innerText.includes('5380000')"), 'invalid precision clears raw value');
    await enter('5.38');
    await until("document.querySelector('.action-form').innerText.includes('5380000')");
    await evaluate("document.querySelector('.action-form .ui-button').click()");
    await until("!!document.querySelector('.writer-batches:popover-open')");
    await evaluate("document.querySelector('.writer-create').click()");
    await until("!!document.querySelector('.action-form .ui-notice a')");
    const group = await evaluate("JSON.parse(localStorage['0xweb/intents']).pending[0]");
    check(group.intents.length === 2 && group.intents[0].tx.data.startsWith('0x095ea7b3'), 'creates ordered group');
    check(group.account.address === '0x' + '1'.repeat(40) && group.intents.every(item => item.tx.from === group.account.address)
        && group.intents[1].tx.data.endsWith(group.account.address.slice(2)), 'materializes receiver and expected sender');
    await evaluate("document.querySelectorAll('.contract-function')[1].click()");
    await until("document.querySelector('.uint-picker-fixed')?.innerText === '18'");
    await selectAccount();
    await enter('1');
    await until("document.querySelector('.action-preview')?.innerText.includes('0.000777')");
    await evaluate("document.querySelector('.action-form .ui-button').click()");
    await until("!!document.querySelector('.writer-batches button strong')");
    await evaluate("document.querySelector('.writer-batches button strong').click()");
    await until("JSON.parse(localStorage['0xweb/intents']).pending[0].intents.length === 4");
    await evaluate("document.querySelector('.action-form .ui-notice a').click()");
    await until("mask.Compo.find(window.app,'IntentPage')?.model.sender === vault");
    check(await evaluate("mask.Compo.find(window.app,'IntentPage').model.calls[3].data.endsWith(vault.slice(2))"), 'review uses the selected account');
    check(await evaluate("document.body.innerText.includes('Sender locked') && !document.querySelector('.review-sender .account-picker-trigger')?.offsetWidth"), 'action sender is read-only');
    await send('Page.navigate',{url:baseUrl+'/devbook/action'});
    await ready();
    await until("document.querySelector('.uint-picker-fixed')?.innerText === '6'");
    await send('Page.navigate', {url:baseUrl+'/c/Token/actions'});
    await ready();
    await until("document.querySelector('.uint-picker-fixed')?.innerText === '6'");
    check(await evaluate("document.querySelector('.contract-function.active').innerText === 'Transfer' && !window.balanceOwner"), 'ERC20 transfer waits for sender');
    await selectAccount();
    await until("document.querySelector('.action-preview')?.innerText.includes('12.345678')");
    check(await evaluate("window.balanceOwner === vault"), 'balanceOf uses the selected sender');
    await evaluate(`
        const recipient = document.querySelector('.action-form .address-picker > input');
        recipient.value = '0x' + '3'.repeat(40);
        recipient.dispatchEvent(new Event('input',{bubbles:true}));
    `);
    await enter('5.38');
    await until("!document.querySelector('.action-form .ui-button').disabled");
    await evaluate("document.querySelector('.action-form .ui-button').click()");
    await until("!!document.querySelector('.writer-batches:popover-open')");
    await evaluate("document.querySelector('.writer-create').click()");
    await until("!!document.querySelector('.action-form .ui-notice a')");
    const transfer = await evaluate("JSON.parse(localStorage['0xweb/intents']).pending.at(-1).intents[0].tx");
    check(transfer.to === '0x' + '2'.repeat(40) && transfer.data === '0xa9059cbb' + '3'.repeat(40).padStart(64, '0')
        + (5_380_000).toString(16).padStart(64, '0'), 'transfer encodes recipient and six-decimal amount');
    await evaluate("Array.from(document.querySelectorAll('.contract-function')).find(x => x.innerText === 'Allowance').click()");
    await until("document.querySelector('.action-form').innerText.includes('New allowance')");
    await selectAccount();
    await evaluate(`
        const spender = document.querySelector('.action-form .address-picker > input');
        spender.value = '0x' + '4'.repeat(40);
        spender.dispatchEvent(new Event('input',{bubbles:true}));
    `);
    await until("document.querySelector('.action-preview')?.innerText.includes('2.5')");
    check(await evaluate("allowanceArgs[0] === vault && allowanceArgs[1] === '0x' + '4'.repeat(40)"), 'preview uses sender and spender');
    check(await evaluate("document.querySelector('.action-form .ui-button').disabled"), 'empty amount does not revoke');
    for (const [amount, raw] of [['1.25', 1_250_000], ['0', 0]]) {
        await enter(amount);
        await until("!document.querySelector('.action-form .ui-button').disabled");
        await evaluate("document.querySelector('.action-form .ui-button').click()");
        await until("!!document.querySelector('.writer-batches:popover-open')");
        await evaluate("document.querySelector('.writer-create').click()");
        await until("!!document.querySelector('.action-form .ui-notice a')");
        const approval = await evaluate("JSON.parse(localStorage['0xweb/intents']).pending.at(-1).intents[0].tx");
        check(approval.to === transfer.to && approval.data === '0x095ea7b3' + '4'.repeat(40).padStart(64, '0')
            + raw.toString(16).padStart(64, '0'), 'approve encodes spender and amount ' + amount);
    }
    await send('Page.navigate', {url:baseUrl+'/c/Vault/actions?asyncRedeem'});
    await ready();
    await until("document.querySelectorAll('.contract-function').length === 4");
    const choices = await evaluate("Array.from(document.querySelectorAll('.contract-function'), el => el.innerText.trim())");
    check(choices.sort().join(',') === 'Claim Redeem,Deposit,Mint,Request Redeem', 'hybrid vault retains synchronous deposits only');
    await evaluate("Array.from(document.querySelectorAll('.contract-function')).find(x => x.innerText === 'Request Redeem').click()");
    await until("document.querySelector('.uint-picker-fixed')?.innerText === '18'");
    await selectAccount();
    await enter('1000');
    await until("document.querySelector('.action-preview')?.innerText.includes('1025.34')");
    check(await evaluate("document.querySelectorAll('.action-form .uint-picker input')[1].value === '0'"), 'default aggregate request ID');
    await evaluate(`
        const id = document.querySelectorAll('.action-form .uint-picker input')[1];
        id.value = '250';
        id.dispatchEvent(new Event('input',{bubbles:true}));
    `);
    await until("document.querySelector('.action-preview')?.innerText.includes('250')");
    check(await evaluate("!document.querySelector('.action-form .writer-add').disabled"), 'async redemption is ready to batch');
    check(errors.length === 0, 'no browser errors ' + JSON.stringify(errors));
};

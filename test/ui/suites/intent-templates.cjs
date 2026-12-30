module.exports = async ({ send, evaluate, check, delay, ready, errors, baseUrl }) => {
    await send('Page.addScriptToEvaluateOnNewDocument', { source: `
        const previous = window.fetch;
        const vault = '0x' + '1'.repeat(40);
        const asset = '0x' + '2'.repeat(40);
        window.fetch = (input, options) => {
            const url = new URL(input, location.href);
            const path = decodeURIComponent(url.pathname);
            if (path === '/api/intent-templates') {
                return Promise.resolve(Response.json([${JSON.stringify(require('../../../data/intent-templates/erc4626.json'))}]));
            }
            if (path === '/api/config') {
                return Promise.resolve(Response.json({web3:{eth:{chainId:1}}}));
            }
            if (path === '/api/c/list') {
                return Promise.resolve(Response.json([{name:'Vault',address:vault,platform:'eth'}]));
            }
            if (path.startsWith('/api/c/info/')) {
                return Promise.resolve(Response.json({files:[]}));
            }
            if (path === '/api/c/abi/Vault') {
                const abi = ['asset','decimals','deposit','mint','previewMint','previewDeposit','previewWithdraw','previewRedeem','withdraw','redeem'].map(name => ({
                    type:'function', name, inputs: ({
                        asset:[], decimals:[], deposit:['uint256','address'], mint:['uint256','address'],
                        previewMint:['uint256'], previewDeposit:['uint256'], previewWithdraw:['uint256'], previewRedeem:['uint256'], withdraw:['uint256','address','address'], redeem:['uint256','address','address']
                    })[name].map(type => ({type})), outputs:[{type:name === 'asset' ? 'address' : name === 'decimals' ? 'uint8' : 'uint256'}],
                    stateMutability:['asset','decimals'].includes(name) || name.startsWith('preview') ? 'view' : 'nonpayable'
                }));
                return Promise.resolve(Response.json(abi));
            }
            if (path.startsWith('/api/c/read/')) {
                return Promise.resolve(Response.json(path.includes('asset(') ? asset :
                    path.includes('balanceOf(') ? '12345678' : path.includes('previewDeposit(') ? '5150000000000000000' :
                    path.includes('previewMint(') ? '777' : path.includes(asset) ? 6 : 18));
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
    const enter = value => evaluate(`var amount = document.querySelector('.intent-template .uint-picker input'); amount.value = '${value}'; amount.dispatchEvent(new Event('input',{bubbles:true}));`);
    await send('Page.navigate', {url:baseUrl+'/contract/Vault/templates'});
    await ready();
    await until("document.querySelector('.uint-picker-fixed')?.innerText === '6'");
    check(await evaluate("document.querySelectorAll('.contract-function').length === 4"), 'all compatible templates');
    await enter('5.38');
    await until("document.querySelector('.intent-template').innerText.includes('5380000')");
    check(await evaluate("document.querySelector('.intent-template .ui-button').disabled"), 'sender required before saving');
    await until("document.querySelector('.template-preview')?.innerText.includes('5.15')");
    check(await evaluate("!document.querySelector('.template-preview').innerText.includes('12.345678')"), 'balance waits for sender');
    await selectAccount();
    await until("document.querySelector('.template-preview').innerText.includes('12.345678')");
    check(await evaluate("document.querySelector('.template-preview code[title=\"5150000000000000000\"]').innerText === '5.15'"), 'vault decimals and exact raw tooltip');
    await until("!document.querySelector('.intent-template .ui-button').disabled");
    check(await evaluate("amount.value === '5.38'"), 'keeps human amount');
    await enter('1.0000001');
    await delay(350);
    check(await evaluate("document.querySelector('.intent-template .ui-button')?.disabled && !document.body.innerText.includes('5380000')"), 'invalid precision clears raw value');
    await enter('5.38');
    await until("document.querySelector('.intent-template').innerText.includes('5380000')");
    await evaluate("document.querySelector('.intent-template .ui-button').click()");
    await until("!!document.querySelector('.writer-batches:popover-open')");
    await evaluate("document.querySelector('.writer-create').click()");
    await until("!!document.querySelector('.intent-template .ui-notice a')");
    const group = await evaluate("JSON.parse(localStorage['0xweb/intents']).pending[0]");
    check(group.intents.length === 2 && group.intents[0].tx.data.startsWith('0x095ea7b3'), 'creates ordered group');
    check(group.account.address === '0x' + '1'.repeat(40) && group.intents.every(item => item.tx.from === group.account.address)
        && group.intents[1].tx.data.endsWith(group.account.address.slice(2)), 'materializes receiver and expected sender');
    await evaluate("document.querySelectorAll('.contract-function')[1].click()");
    await until("document.querySelector('.uint-picker-fixed')?.innerText === '18'");
    await selectAccount();
    await enter('1');
    await until("document.querySelector('.template-preview')?.innerText.includes('0.000777')");
    await evaluate("document.querySelector('.intent-template .ui-button').click()");
    await until("!!document.querySelector('.writer-batches button strong')");
    await evaluate("document.querySelector('.writer-batches button strong').click()");
    await until("JSON.parse(localStorage['0xweb/intents']).pending[0].intents.length === 4");
    await evaluate("document.querySelector('.intent-template .ui-notice a').click()");
    await until("mask.Compo.find(window.app,'IntentPage')?.model.sender === vault");
    check(await evaluate("mask.Compo.find(window.app,'IntentPage').model.calls[3].data.endsWith(vault.slice(2))"), 'review uses the selected account');
    check(await evaluate("document.body.innerText.includes('Sender locked') && !document.querySelector('.review-sender .account-picker-trigger')?.offsetWidth"), 'template sender is read-only');
    await send('Page.navigate',{url:baseUrl+'/devbook/intent-template'});
    await ready();
    await until("document.querySelector('.uint-picker-fixed')?.innerText === '6'");
    check(errors.length === 0, 'no browser errors ' + JSON.stringify(errors));
};

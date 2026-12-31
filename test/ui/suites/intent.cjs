module.exports = async ({ send, evaluate, check, delay, ready, errors, baseUrl, screenshot }) => {
    await send('Runtime.enable'); await send('Network.enable'); await send('Page.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false });
    await send('Network.setCacheDisabled',{cacheDisabled:true});
    await send('Page.addScriptToEvaluateOnNewDocument',{source:`
        localStorage.setItem('0xweb/config', JSON.stringify({ public: false, chains: {} }));
        const originalFetch=(url,options)=>{
            if (url.includes('/hardhat/simulate')) {
                return Promise.resolve(Response.json({
                    success: false,
                    error: "ERC20: transfer amount exceeds balance\\n  \\x1b[90mdelegatecall\\x1b[0m \\x1b[35mtransfer\\x1b[0m \\x1b[1;31m[FAILED]\\x1b[0m <b>literal</b>"
                }));
            }
            if (url.includes('/gas/estimate')) return Promise.resolve(Response.json({gas:'46500'}));
            if (url.includes('/gas/price')) return Promise.resolve(Response.json({price:'2000000000'}));
            if (url.includes('/token/price/ETH')) return Promise.resolve(Response.json({price:2000}));
            return baseFetch(url,options);
        };
        const baseFetch=window.fetch;
        window.intentFixture={key:'demo',tx:{nonce:8,gas:'0x1234',from:'0x1111111111111111111111111111111111111111',to:'0x2222222222222222222222222222222222222222',chainId:'0x1',value:'0x0',data:'0x095ea7b3'+'3333333333333333333333333333333333333333'.padStart(64,'0')+'2500000000'.replace(/.*/,BigInt(2500000000).toString(16)).padStart(64,'0')},abis:['function approve(address spender, uint256 value)']};
        window.fetch=(url,options)=>{
            if (url === '/api/intent/demo/save') {
                window.intentFixture = JSON.parse(options.body).intent;
                return Promise.resolve(Response.json(window.intentFixture));
            }
            if (url === '/api/intents/list') {
                return new Promise(resolve=>{
                    window.finishIntent=()=>resolve(Response.json(window.fixtureStatus >= 400 ? window.intentFixture : [window.intentFixture], {status:window.fixtureStatus || 200}));
                });
            }
            return originalFetch(url,options);
        };
    `});
    await send('Page.navigate',{url:`${baseUrl}/intent/demo`}); await ready();
    check(await evaluate("document.body.innerText.includes('Loading intent...')"),'nonblocking load');
    await evaluate('window.finishIntent()'); await delay(500);
    check(await evaluate("document.body.innerText.includes('function approve(address spender, uint256 value)') && document.body.innerText.includes('2500000000')"),'decoded ABI');
    check(await evaluate(`(() => {
        const color = selector => getComputedStyle(document.querySelector(selector)).color;
        return color('.review-type .number') !== color('.review-type .address')
            && color('.review-type .number') === color('.review-signature .number')
            && color('.review-type .address') === color('.review-signature .address');
    })()`), 'consistent ABI type colors');
    check(await evaluate("(() => { const links = [...document.querySelectorAll('.intent-overview .ui-address-link a')]; return links.length === 2 && links.every(x => x.href === 'https://etherscan.io/address/' + x.previousElementSibling.previousElementSibling.textContent && x.target === '_blank'); })()"), 'target and decoded address explorer links');
    check(await evaluate("document.querySelector('.review-sender .account-picker-address').title === window.intentFixture.tx.from"), 'original sender in picker');
    await evaluate("mask.Compo.find(mask.Compo.find(window.app, 'IntentPage'), 'TxSimulation').simulate()");
    await evaluate("window.messageNode = document.querySelector('.tx-simulation [role=alert] .ui-ansi-text'); void 0");
    check(await evaluate("messageNode.textContent === 'ERC20: transfer amount exceeds balance\\n  delegatecall transfer [FAILED] <b>literal</b>'"), 'simulation preserves indentation and literal markup');
    check(await evaluate("messageNode.querySelector('.ansi-red.ansi-bold').textContent === '[FAILED]' && !messageNode.querySelector('b')"), 'combined ANSI styles and plain text');
    const chevron = () => evaluate(`(() => {
        const icon = document.querySelector('.review-chevron');
        const rect = icon.getBoundingClientRect();
        const heading = icon.closest('.review-heading');
        const tools = heading.querySelector('.review-tools');
        return {
            x: rect.x + rect.width / 2, y: rect.y + rect.height / 2,
            last: rect.left >= (tools?.getBoundingClientRect().right ?? 0) && heading.getBoundingClientRect().right - rect.right < 10,
            down: new DOMMatrix(getComputedStyle(icon).transform).b === 1
        };
    })()`);
    const opened = await chevron();
    check(opened.down && opened.last, 'expanded chevron points down at row end');
    for (const expanded of [false, true]) {
        const { x, y } = opened;
        await send('Input.dispatchMouseEvent', { type:'mousePressed', button:'left', clickCount:1, x, y });
        await send('Input.dispatchMouseEvent', { type:'mouseReleased', button:'left', clickCount:1, x, y });
        await delay(220);
        check((await chevron()).down === expanded, 'chevron follows row expansion');
    }
    check(await evaluate("document.querySelector('.review-key code').textContent === window.intentFixture.key && document.querySelector('.detail-back').pathname === '/intents'"), 'intent ID and back navigation');
    check(await evaluate("document.querySelector('.intent-simulation-row .ui-badge-error')?.textContent === 'Simulation failed'"), 'failed simulation has error badge');
    const iconAligned = selector => evaluate(`(() => {
        const icon = document.querySelector('${selector} .ui-icon');
        const label = icon.parentElement.nextElementSibling.getBoundingClientRect();
        const rect = icon.getBoundingClientRect();
        return label.left - rect.right >= 8 && Math.abs(rect.y + rect.height / 2 - label.y - label.height / 2) < 1;
    })()`);
    check(await iconAligned('.intent-delete'), 'delete icon centered with label');
    check(await evaluate("mask.Compo.find(window.app, 'IntentPage').model.gasEstimate === 46500 && document.querySelector('.detail-network').textContent.trim() === 'Ethereum'"), 'gas and network resolve with cached chains map');
    await screenshot('single');
    check(await evaluate("document.querySelectorAll('.intent-checks .intent-check-icon.is-warning').length===3"),'disconnected warnings');
    check(await evaluate("!document.querySelector('.intent-page .connect-button') && !document.querySelector('.topbar-right .connect-button > button').disabled"),'wallet connection only in header');
    await evaluate("document.querySelector('.topbar-right .connect-button > button').click()");
    check(await evaluate("document.querySelector('.topbar-right .connect-button dialog').open"),'connect opens wallet dialog');

    await evaluate(`window.intentCtr=mask.Compo.find(window.app,'IntentPage'); const service=window.intentCtr.service; service.connected={account:window.intentFixture.tx.from,provider:{request:async({method})=>method==='eth_accounts'?[window.intentFixture.tx.from]:'0x1'}}; service.emit('connected',service.connected); void 0;`);await delay(100);
    check(await evaluate("document.querySelectorAll('dialog:modal').length===0"),'account selection closes the hidden modal');
    const point = await evaluate("(() => { const r=document.querySelector('.connect-button > button').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}; })()");
    await send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...point});
    await send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...point});
    check(await evaluate("document.querySelector('.connect-button dialog').open"),'page receives real pointer clicks after account selection');
    await evaluate("document.querySelector('.connect-button dialog').close()");
    check(await evaluate("document.body.innerText.includes('Matches expected sender') && document.body.innerText.includes('Correct network (1)')"),'wallet checks');
    check(await evaluate("[...document.querySelectorAll('.intent-action > button')].some(x=>x.textContent==='Submit transaction' && !x.disabled)"),'connected submit action');
    check(await evaluate("document.querySelectorAll('.intent-checks .intent-check-icon.is-success').length===3"),'all checks green');
    await evaluate("window.intentCtr.service.connected.provider.request=async({method})=>method==='eth_accounts'?[window.intentFixture.tx.from]:'0x2'; window.intentCtr.checkWallet()");await delay(100);
    check(await evaluate("document.body.innerText.includes('Wrong network (2)')"),'wrong network');
    check(await evaluate("document.querySelectorAll('.intent-checks .intent-check-icon.is-success').length===2 && document.querySelectorAll('.intent-checks .intent-check-icon.is-warning').length===1"),'network warning');
    await evaluate("window.intentCtr.service.connected.account='0x4444444444444444444444444444444444444444'; window.intentCtr.service.connected.provider.request=async({method})=>method==='eth_accounts'?['0x4444444444444444444444444444444444444444']:'0x1'; window.intentCtr.checkWallet()");await delay(100);
    check(await evaluate("document.body.innerText.includes('Wrong account connected')"),'wrong account');
    await evaluate("document.querySelector('.review-sender .account-picker-trigger').click()");
    await delay(120);
    await evaluate(`
        const senderInput = document.querySelector('.review-sender .account-picker-search input');
        senderInput.value = window.intentCtr.service.connected.account;
        senderInput.dispatchEvent(new Event('input', { bubbles: true }));
        document.querySelector('.review-sender .account-picker-footer button').click();
    `);
    await delay(200);
    check(await evaluate(`(() => {
        const { model, service } = window.intentCtr;
        const sender = service.connected.account;
        return window.intentFixture.draft?.sender.address === sender && !window.intentFixture.source
            && model.direct && model.senderMatches && !model.routeError && model.gasFrom === sender
            && model.review.tx.from === sender && model.intent.tx.from === window.intentFixture.tx.from
            && model.review.tx.nonce == null && model.review.tx.gas == null
            && mask.Compo.find(window.intentCtr, 'TxSimulation').tx.from === sender
            && mask.Compo.find(window.intentCtr, 'TxTraces').tx.from === sender;
    })()`), 'selected wallet replaces original sender for direct review, simulation and gas');
    await evaluate("document.querySelector('.review-sender .ui-button').click()");
    await delay(180);
    check(await evaluate("window.intentCtr.model.review.tx.from === window.intentFixture.tx.from && !window.intentCtr.model.senderMatches"), 'reset rechecks original wallet');
    await evaluate("window.intentCtr.model.submissionStatus='Transaction confirmed.'; window.intentCtr.model.transactionHash='0x'+'a'.repeat(64); window.intentCtr.showProgress()");
    check(await evaluate("document.querySelector('.intent-page + dialog')?.open || [...document.querySelectorAll('dialog')].some(x=>x.open && x.textContent.includes('Transaction confirmed.'))"),'progress dialog');
    await evaluate("[...document.querySelectorAll('dialog')].filter(x=>x.open).forEach(x=>x.close())");
    await evaluate("window.fixtureStatus=404; window.intentFixture={message:'Intent not found'}; window.intentCtr.retry(); window.finishIntent()");await delay(100);
    check(await evaluate("[...document.querySelectorAll('.intent-page [role=alert]')].some(x=>x.offsetWidth && x.textContent.includes('Intent not found'))"),'not found state');
    await evaluate("window.fixtureStatus=200; window.intentFixture={key:'demo',tx:{chainId:'0x1',value:'0x20000000000001',data:'0xdeadbeef'}}; [...document.querySelectorAll('.intent-page button')].find(x=>x.textContent==='Try again').click(); window.finishIntent()");await delay(100);
    check(await evaluate("document.body.innerText.includes('No matching ABI available') && document.body.innerText.includes('9007199254740993')"),'retry, raw fallback and exact large values');
    await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});
    check(await evaluate("document.documentElement.scrollWidth<=innerWidth"),'mobile overflow');
    await evaluate(`const from='0x'+'1'.repeat(40);
        window.intentFixture={key:'demo',type:'group',submission:{status:'proposed',action:'safe-propose',account:{address:from,type:'safe'},confirmations:1,threshold:3},
            intents:['2','3'].map((n,i)=>({key:n,type:'tx',parentIntent:'demo',tx:{from,to:'0x'+n.repeat(40),chainId:1,data:'0x1234'}}))};
        window.intentCtr.retry(); window.finishIntent()`);
    await delay(250);
    check(await evaluate("document.body.innerText.includes('proposed') && document.querySelectorAll('.review-list li').length===2 && !document.querySelector('.intent-action')?.offsetWidth"), 'group review without direct submission');
    check(await evaluate("!document.querySelector('.review-sender .account-picker-trigger')?.offsetWidth"), 'submitted sender is locked');
    check(await evaluate("document.body.innerText.includes('1 / 3') && !document.querySelector('.intent-gas-heading')?.offsetWidth"), 'Safe progress without gas');
    check(await iconAligned('.intent-export'), 'download icon centered with label');
    await screenshot('mobile-group');
    check(await evaluate("document.documentElement.scrollWidth<=innerWidth"),'mobile group layout');
    await evaluate("[...document.querySelectorAll('.intent-page button')].find(x=>x.textContent.includes('Expand all')).click()");
    check(await evaluate("[...document.querySelectorAll('.review-body')].filter(x=>x.offsetWidth).length===2"), 'expand all calls');
    await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1100,deviceScaleFactor:1,mobile:false});
    await evaluate(`delete window.intentFixture.submission;
        window.intentCtr.model.transactionHash='';
        window.intentCtr.model.submissionStatus='';
        window.intentCtr.service.connected.provider.request = async ({method,params}) => {
            if (method === 'eth_accounts') return [window.intentCtr.service.connected.account];
            if (method === 'eth_chainId') return '0x1';
            if (method === 'eth_call') return '0x'+'1'.padStart(64,'0');
            throw Error('Unexpected request '+method);
        };
        const before = window.fetch;
        window.fetch=(url,options)=>{
            if (String(url).includes('/safe/wallet')) return Promise.resolve(Response.json({nonce:5}));
            if (String(url).includes('simulate-batch')) return Promise.resolve(Response.json([{success:true},{success:false,error:'Reverted call'}]));
            if (String(url).includes('/reorder')) {
                const keys=JSON.parse(options.body).keys.split(',');
                window.intentFixture.intents=keys.map(k=>window.intentFixture.intents.find(x=>x.key===k));
                return Promise.resolve(Response.json(window.intentFixture));
            }
            return before(url,options);
        };
        window.intentCtr.client.server.http.fetcher=window.fetch;
        window.intentCtr.retry(); window.finishIntent();`);
    await delay(350);
    check((await chevron()).last, 'chevron follows reorder and removal controls');
    await screenshot('safe');
    check(await evaluate("document.body.innerText.includes('Propose to Safe')"), 'Safe proposal available for verified owner');
    await evaluate("document.querySelector('.review-tools button[title=\"Move down\"]').click()");
    await delay(200);
    check(await evaluate("document.querySelector('.review-title').innerText.includes('3333')"), 'group order updated');
    await evaluate("[...document.querySelectorAll('.intent-page button')].find(x=>x.offsetWidth && x.textContent.includes('Run simulation')).click()");
    await delay(250);
    check(await evaluate("document.querySelectorAll('.review-result').length===2 && document.body.innerText.includes('Failed')"), 'group simulation renders each result');
    check(await evaluate("!document.querySelector('.review-sender .review-edit')"), 'sender type comes from the picker');
    await evaluate(`
        const signer = { type:'eoa', name:'Signer', address:window.intentCtr.service.connected.account };
        const safe = { type:'safe', name:'Treasury Safe', platform:'eth', address:'0x'+'5'.repeat(40), operatorId:':'+signer.address };
        const lock = { type:'timelock', name:'Governance', platform:'eth', address:'0x'+'6'.repeat(40), operatorId:'eth:'+safe.address };
        const directLock = { ...lock, name:'Direct timelock', address:'0x'+'7'.repeat(40), operatorId:':'+signer.address };
        localStorage.setItem('0xweb/accounts', JSON.stringify([signer, safe, lock, directLock]));
        document.querySelector('.review-sender .account-picker-trigger').click();
    `);
    await delay(120);
    check(await evaluate("document.querySelector('.review-sender .account-picker-search input').value === window.intentFixture.intents[0].tx.from && !document.querySelector('.review-sender .account-picker-option')?.offsetWidth"), 'unsaved sender opens in custom mode');
    const fit = await evaluate(`(async () => {
        await document.fonts.ready;
        const input = document.querySelector('.review-sender .account-picker-search input');
        input.setSelectionRange(input.value.length, input.value.length);
        await new Promise(requestAnimationFrame);
        return {
            width: input.closest('.account-picker-menu').offsetWidth,
            font: getComputedStyle(input).fontSize,
            overflow: input.scrollWidth - input.clientWidth,
            scroll: input.scrollLeft
        };
    })()`);
    check(fit.width === 360 && fit.font === '12px' && fit.overflow === 0 && fit.scroll === 0, 'full sender address fits ' + JSON.stringify(fit));
    await evaluate("document.querySelector('.review-sender .account-picker-tabs button').click()");
    await delay(120);
    await evaluate("[...document.querySelectorAll('.review-sender .account-picker-option')].find(x => x.innerText.includes('Direct timelock')).click()");
    await delay(300);
    check(await evaluate("document.body.innerText.includes('Schedule transactions')"), 'saved timelock with wallet proposer');
    await evaluate("document.querySelector('.review-sender .account-picker-trigger').click()");
    await delay(120);
    await evaluate("[...document.querySelectorAll('.review-sender .account-picker-option')].find(x => x.innerText.includes('Governance')).click()");
    await delay(250);
    check(await evaluate("window.intentCtr.model.signer === signer.address && window.intentCtr.model.sender === lock.address && window.intentCtr.model.accounts[1].address === safe.address && document.body.innerText.includes('Propose to Safe')"), 'saved Timelock via Safe and wallet');
    await evaluate("document.querySelector('.review-sender .ui-button').click()");
    await delay(200);
    check(await evaluate("window.intentCtr.model.sender === window.intentFixture.intents[0].tx.from && window.intentCtr.model.route === 'safe'"), 'restore original sender');
    check(errors.length===0,JSON.stringify(errors));
    
};

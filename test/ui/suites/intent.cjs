module.exports = async ({ send, evaluate, check, delay, ready, errors, baseUrl, screenshot }) => {
    await send('Runtime.enable'); await send('Network.enable'); await send('Page.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false });
    await send('Network.setCacheDisabled',{cacheDisabled:true});
    await send('Page.addScriptToEvaluateOnNewDocument',{source:`
        const originalFetch=window.fetch;
        window.intentFixture={key:'demo',tx:{from:'0x1111111111111111111111111111111111111111',to:'0x2222222222222222222222222222222222222222',chainId:'0x1',value:'0x0',data:'0x095ea7b3'+'3333333333333333333333333333333333333333'.padStart(64,'0')+'2500000000'.replace(/.*/,BigInt(2500000000).toString(16)).padStart(64,'0')},abis:['function approve(address spender, uint256 value)']};
        window.fetch=(url,options)=> String(url).includes('/api/intent/') ? new Promise(resolve=>{window.finishIntent=()=>resolve(new Response(JSON.stringify(window.intentFixture),{status:window.fixtureStatus || 200}));}) : originalFetch(url,options);
    `});
    await send('Page.navigate',{url:`${baseUrl}/intent/demo`}); await ready();
    check(await evaluate("document.body.innerText.includes('Loading intent...')"),'nonblocking load');
    await evaluate('window.finishIntent()'); await delay(500);
    check(await evaluate("document.body.innerText.includes('approve(address,uint256)') && document.body.innerText.includes('2500000000')"),'decoded ABI');
    check(await evaluate("(() => { const links = [...document.querySelectorAll('.intent-page .ui-address-link a')]; return links.length === 3 && links.every(x => x.href === 'https://etherscan.io/address/' + x.previousElementSibling.previousElementSibling.textContent && x.target === '_blank'); })()"), 'sender, target and decoded address explorer links');
    check(await evaluate("document.querySelectorAll('.intent-check-icon.is-warning').length===3"),'disconnected warnings');
    check(await evaluate("!!document.querySelector('.intent-action .connect-button > .ui-button-primary') && !document.querySelector('.intent-action .connect-button > button').disabled"),'primary connect action');
    await evaluate("document.querySelector('.intent-action .connect-button > button').click()");
    check(await evaluate("document.querySelector('.intent-action dialog').open"),'connect opens wallet dialog');

    await evaluate(`window.intentCtr=mask.Compo.find(window.app,'IntentPage'); const service=window.intentCtr.service; service.connected={account:window.intentFixture.tx.from,provider:{request:async({method})=>method==='eth_accounts'?[window.intentFixture.tx.from]:'0x1'}}; service.emit('connected',service.connected); void 0;`);await delay(100);
    check(await evaluate("document.querySelectorAll('dialog:modal').length===0"),'account selection closes the hidden modal');
    const point = await evaluate("(() => { const r=document.querySelector('.connect-button > button').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}; })()");
    await send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...point});
    await send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...point});
    check(await evaluate("document.querySelector('.connect-button dialog').open"),'page receives real pointer clicks after account selection');
    await evaluate("document.querySelector('.connect-button dialog').close()");
    check(await evaluate("document.body.innerText.includes('Matches expected sender') && document.body.innerText.includes('Correct network (1)')"),'wallet checks');
    check(await evaluate("[...document.querySelectorAll('.intent-action > button')].some(x=>x.textContent==='Submit transaction' && !x.disabled)"),'connected submit action');
    check(await evaluate("document.querySelectorAll('.intent-check-icon.is-success').length===3"),'all checks green');
    await evaluate("window.intentCtr.service.connected.provider.request=async({method})=>method==='eth_accounts'?[window.intentFixture.tx.from]:'0x2'; window.intentCtr.checkWallet()");await delay(100);
    check(await evaluate("document.body.innerText.includes('Wrong network (2)')"),'wrong network');
    check(await evaluate("document.querySelectorAll('.intent-check-icon.is-success').length===2 && document.querySelectorAll('.intent-check-icon.is-warning').length===1"),'network warning');
    await evaluate("window.intentCtr.service.connected.account='0x4444444444444444444444444444444444444444'; window.intentCtr.service.connected.provider.request=async({method})=>method==='eth_accounts'?['0x4444444444444444444444444444444444444444']:'0x1'; window.intentCtr.checkWallet()");await delay(100);
    check(await evaluate("document.body.innerText.includes('Wrong account connected')"),'wrong account');
    await evaluate("window.intentCtr.model.submissionStatus='Transaction confirmed.'; window.intentCtr.model.transactionHash='0x'+'a'.repeat(64); window.intentCtr.showProgress()");
    check(await evaluate("document.querySelector('.intent-page + dialog')?.open || [...document.querySelectorAll('dialog')].some(x=>x.open && x.textContent.includes('Transaction confirmed.'))"),'progress dialog');
    await evaluate("[...document.querySelectorAll('dialog')].filter(x=>x.open).forEach(x=>x.close())");
    await evaluate("window.fixtureStatus=404; window.intentFixture={message:'Intent not found'}; window.intentCtr.retry(); window.finishIntent()");await delay(100);
    check(await evaluate("document.querySelector('.intent-page [role=alert]').textContent==='Intent not found'"),'not found state');
    await evaluate("window.fixtureStatus=200; window.intentFixture={key:'demo',tx:{chainId:'0x1',value:'0x20000000000001',data:'0xdeadbeef'}}; [...document.querySelectorAll('.intent-page button')].find(x=>x.textContent==='Try again').click(); window.finishIntent()");await delay(100);
    check(await evaluate("document.body.innerText.includes('No matching ABI available') && document.body.innerText.includes('9007199254740993')"),'retry, raw fallback and exact large values');
    await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});
    check(await evaluate("document.documentElement.scrollWidth<=innerWidth"),'mobile overflow');
    check(errors.length===0,JSON.stringify(errors));
    
};

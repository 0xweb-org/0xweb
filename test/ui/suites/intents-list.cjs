module.exports = async ({ send, evaluate, check, delay, ready, errors, baseUrl, screenshot }) => {
    await send('Runtime.enable'); await send('Network.enable'); await send('Page.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false });
    await send('Network.setCacheDisabled',{cacheDisabled:true});
    await send('Page.addScriptToEvaluateOnNewDocument',{source:`
        const original=window.fetch;
        window.list=[{key:'demo',tx:{from:'0x1111111111111111111111111111111111111111',to:'0x2222222222222222222222222222222222222222',chainId:'0x1'}}];
        window.fetch=(url,options)=>url==='/api/intents/list'?new Promise(resolve=>{window.finishList=()=>resolve(new Response(JSON.stringify(window.list),{status:window.listStatus||200}))}):url==='/api/intent/demo/view'?Promise.resolve(new Response(JSON.stringify(window.list[0]))):original(url,options);
    `});
    await send('Page.navigate',{url:`${baseUrl}/intents`});await ready();
    check(await evaluate("document.body.innerText.includes('Loading intents...')"),'loading');
    await evaluate('window.finishList()');await delay(200);
    check(await evaluate("document.querySelector('.intents-page tbody').innerText.includes('demo')"),'list rendered');
    await evaluate("document.querySelector('.intents-page input[type=checkbox]').click()");
    check(await evaluate("mask.Compo.find(window.app,'IntentsPage').model.intents[0].checked"),'intent selection is bound');
    check(await evaluate("document.querySelector('.nav-link.active').textContent==='Intents'"),'navigation active');
    await send('Emulation.setDeviceMetricsOverride',{width:320,height:844,deviceScaleFactor:1,mobile:false});
    check(await evaluate("document.documentElement.scrollWidth<=innerWidth"),'mobile overflow');
    await evaluate("document.querySelector('.intents-page a[href=\"/intent/demo\"]').click()");
    for(let i=0;i<60;i++){if(await evaluate("!!document.querySelector('.intent-layout')")){break;}await delay(100);}
    check(await evaluate("location.pathname==='/intent/demo' && !!document.querySelector('.intent-layout')"),'select intent');
    await evaluate("document.querySelector('.nav-link[href=\"/intents\"]').click()");await delay(100);
    await evaluate("window.list=[]; document.querySelector('.intents-page button').click(); window.finishList()");await delay(200);
    check(await evaluate("document.body.innerText.includes('No pending transaction intents.')"),'empty list');
    await evaluate("window.listStatus=500;window.list={message:'Unable to list intents'};document.querySelector('.intents-page button').click();window.finishList()");await delay(100);
    check(await evaluate("document.querySelector('.intents-page [role=alert]').textContent==='Unable to list intents'"),'error state');
    await evaluate("window.listStatus=200;window.list=[];document.querySelector('.intents-page button').click();window.finishList()");await delay(100);
    check(await evaluate("document.body.innerText.includes('No pending transaction intents.')"),'refresh recovery');
    await evaluate(`
        window.serverIntent = {key:'demo',type:'tx',tx:{from:'0x'+'1'.repeat(40),to:'0x'+'2'.repeat(40),chainId:1}};
        window.list = [serverIntent];
        window.localClient = mask.Compo.find(window.app,'IntentsPage').client.local;
        window.call = {to:'0x'+'3'.repeat(40),chainId:1,data:'0xd0e30db0',value:'10',abi:'function deposit() payable'};
        localStorage.setItem('0xweb/intents', JSON.stringify({pending:[{...serverIntent,abis:['function transfer(address dst,uint256 wad)'],tx:{...serverIntent.tx,to:call.to,data:'0xa9059cbb'+'4'.repeat(40).padStart(64,'0')+'7'.padStart(64,'0')}}],results:[]}));
        document.querySelector('.intents-page button').click();
        window.finishList();
    `);
    await delay(200);
    check(await evaluate("document.querySelectorAll('.intents-page tbody tr').length === 2"), 'same key in both stores');
    await evaluate("document.querySelectorAll('.intents-page input[type=checkbox]').forEach(x=>x.click()); mask.Compo.find(window.app,'IntentsPage').group()");
    check(await evaluate("document.body.innerText.includes('separately')"), 'prevent mixed batches');
    await evaluate("window.listStatus=500;window.list={message:'Offline'};document.querySelector('.intents-page button').click();window.finishList()");
    await delay(150);
    check(await evaluate("document.querySelectorAll('.intents-page tbody tr').length === 1 && document.body.innerText.includes('Offline')"), 'browser intents available when server fails');
    await evaluate("document.querySelector('.intents-page a[href*=local]').click()");
    for (let i = 0; i < 60 && !await evaluate("!!document.querySelector('.intent-layout')"); i++) {
        await delay(100);
    }
    check(await evaluate("location.pathname === '/intent/local/demo' && document.body.innerText.includes(call.to)"), 'local route loads browser copy');
    await evaluate(`window.localPage = mask.Compo.findAll(window.app,'IntentPage').find(x=>'saveDraft' in x.client);
        localPage.model.senderAccount = {address:call.to,type:'eoa',name:'Custom'};
        localPage.selectSender();
        localPage.loadIntent()`);
    check(await evaluate("localClient.getIntents()[0].draft.sender.address === call.to && localPage.model.sender === call.to"), 'browser sender persists on reload');
    await evaluate("document.querySelector('.review-edit-args').click()");
    check(await evaluate("document.querySelectorAll('.review-input').length===2 && document.querySelectorAll('.review-input')[1].value==='7'"), 'prefill arguments');
    await evaluate(`window.changeArg = (i,value) => {
        const input = document.querySelectorAll('.review-input')[i];
        input.value = value;
        input.dispatchEvent(new Event('input',{bubbles:true}));
    };
    changeArg(0,'invalid');
    document.querySelector('.review-save').click()`);
    check(await evaluate("!!document.querySelector('.review-args .ui-field-error') && localClient.getIntents()[0].tx.data.endsWith('7')"), 'invalid edit stays unsaved');
    await evaluate("changeArg(0,call.to);changeArg(1,'9007199254740993');document.querySelector('.review-save').click()");
    await delay(150);
    check(await evaluate("localClient.getIntents()[0].tx.data.endsWith('20000000000001') && document.body.innerText.includes('9007199254740993') && localPage.model.sender===call.to"), 'edited calldata stored locally and review refreshed');
    await evaluate("document.querySelector('.review-edit-args').click();changeArg(1,'42');document.querySelector('.review-cancel').click()");
    check(await evaluate("!document.querySelector('.review-input').offsetWidth && localClient.getIntents()[0].tx.data.endsWith('20000000000001')"), 'cancel discards edits');
    check(await evaluate("document.querySelector('.review-args').scrollWidth <= document.querySelector('.review-args').clientWidth"), 'argument controls fit on mobile');
    await evaluate('localPage.resetSender()');
    check(await evaluate("!localClient.getIntents()[0].draft && localPage.model.sender === serverIntent.tx.from"), 'reset clears local override');
    await evaluate(`(async () => {
        window.localGroup = await localClient.appendCall('demo',call);
        window.childKeys = localGroup.intents.map(x=>x.key);
        await localClient.updateGroup('demo',childKeys.slice().reverse());
    })()`);
    check(await evaluate("localClient.getIntents()[0].intents[0].key === childKeys[1]"),'browser reorder');
    await evaluate("localClient.updateGroup('demo',[childKeys[0]])");
    check(await evaluate("localClient.getIntents().some(x=>x.key===childKeys[1] && x.parentIntent===null)"), 'detached child stays local');
    await evaluate(`localClient.submitIntent('demo',{submission:{action:'safe-propose',status:'proposed',account:{type:'safe',address:serverIntent.tx.from},safeTxHash:'0x'+'a'.repeat(64)}})`);
    check(await evaluate("localClient.getIntents()[0].submission.status === 'proposed'"), 'local proposal saved');
    await evaluate("window.hash='0x'+'b'.repeat(64); localClient.submitIntentReceipt(childKeys[1],{transactionHash:hash})");
    await evaluate("localClient.submitIntentReceipt(childKeys[1],{transactionHash:hash,receipt:{transactionHash:hash,status:1,gasUsed:123n}})");
    check(await evaluate("JSON.parse(localStorage['0xweb/intents']).results[0].receipt.gasUsed === '123' && localClient.getIntents().length === 1"),'local hash and receipt update the same record');
    check(errors.length===0,JSON.stringify(errors));
};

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
    check(errors.length===0,JSON.stringify(errors));
};

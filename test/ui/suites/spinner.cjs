module.exports = async ({ send, evaluate, check, delay, ready, errors, baseUrl, screenshot }) => {
    await send('Runtime.enable'); await send('Network.enable'); await send('Page.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false });
    await send('Network.setCacheDisabled',{cacheDisabled:true});
    const inspect = async () => {
        for (let i=0;i<50;i++){if(await evaluate("document.querySelector('.page .ui-loading .ui-spinner')?.getAnimations().length > 0")) break; await delay(100);}
        return await evaluate(`(async()=>{
            const element=document.querySelector('.page .ui-loading .ui-spinner');
            const style=getComputedStyle(element);
            const first=style.transform;
            await new Promise(r=>setTimeout(r,180));
            return {display:style.display,width:element.offsetWidth,height:element.offsetHeight,first,second:style.transform,animations:element.getAnimations().length};
        })()`);
    };
    await send('Page.navigate',{url:`${baseUrl}/devbook/ui`}); await ready();
    const devbook=await inspect();
    check(devbook.width===14 && devbook.height===14,'DevBook spinner has square dimensions');
    check(devbook.first!==devbook.second && devbook.animations===1,'DevBook spinner rotates');
    await send('Page.addScriptToEvaluateOnNewDocument',{source:`const originalFetch=window.fetch; window.fetch=(url,...args)=> url==='/api/c/list' ? new Promise(()=>{}) : originalFetch(url,...args);`});
    await send('Page.navigate',{url:`${baseUrl}/contracts`}); await ready();
    const contracts=await inspect();
    check(contracts.width===14 && contracts.height===14,'Contracts spinner has square dimensions');
    check(contracts.first!==contracts.second && contracts.animations===1,'Contracts spinner rotates');
    check(errors.length===0,JSON.stringify(errors));
    
};

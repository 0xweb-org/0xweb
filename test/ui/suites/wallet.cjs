module.exports = async ({ send, evaluate, check, delay, ready, errors, baseUrl, screenshot }) => {
    await send('Runtime.enable'); await send('Network.enable'); await send('Page.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false });
    await send('Network.setCacheDisabled',{cacheDisabled:true});
    await send('Page.addScriptToEvaluateOnNewDocument',{source:'localStorage.clear()'});
    await send('Page.navigate',{url:`${baseUrl}/devbook`}); await ready();
    await evaluate("window.connectControl = mask.Compo.find(window.app,'ConnectButton'); document.querySelector('.connect-button > button').click()");
    check(await evaluate("document.querySelector('.connect-button dialog').open && document.querySelector('.connect-button dialog').innerText.includes('No browser wallet detected')"),'empty wallet dialog');
    await evaluate(`window.connectControl.service.resolveNs = async () => null;
        window.walletListeners = {}; window.rejectConnect=false;
        window.testAccount='0x1111111111111111111111111111111111111111';
        window.dispatchEvent(new CustomEvent('eip6963:announceProvider',{detail:{info:{uuid:'test-wallet',rdns:'test.wallet',name:'Test Wallet'},provider:{
            on:(event,handler)=>window.walletListeners[event]=handler,
            request:async ({method})=>{if(method==='eth_accounts')return [];if(method==='eth_chainId')return '0x1';if(method==='eth_requestAccounts'){if(window.rejectConnect)throw new Error('Rejected');return [window.testAccount]}}
        }}}));`);
    await delay(300);
    check(await evaluate("document.querySelector('.connect-button dialog').innerText.includes('Test Wallet')"),'wallet discovered');
    await evaluate("[...document.querySelectorAll('.connect-wallet button')].find(x=>x.textContent==='Connect').click()");await delay(400);
    check(await evaluate("document.querySelector('.connect-button > button').textContent.includes('0x1111...1111')"),'connected address');
    check(await evaluate("document.querySelector('.connect-wallet').innerText.includes('Disconnect')"),'account selected');
    await evaluate("[...document.querySelectorAll('.connect-wallet button')].find(x=>x.textContent==='Disconnect').click()");await delay(300);
    check(await evaluate("document.querySelector('.connect-button > button').textContent.includes('Connect wallet')"),'disconnect resets button');
    await evaluate("[...document.querySelectorAll('.connect-wallet button')].find(x=>x.textContent==='Select').click()");await delay(300);
    check(await evaluate("window.connectControl.model.selected===window.testAccount"),'select authorized account');
    await evaluate("window.walletListeners.accountsChanged([])");await delay(300);
    check(await evaluate("!window.connectControl.model.selected"),'account revocation clears selection');
    await evaluate("window.rejectConnect=true; [...document.querySelectorAll('.connect-wallet button')].find(x=>x.textContent==='Connect').click()");await delay(300);
    check(await evaluate("window.connectControl.model.error==='Rejected' && !window.connectControl.model.busy"),'rejection shown and busy cleared');
    check(errors.length===0,JSON.stringify(errors));
    await evaluate("localStorage.removeItem('accounts.json')");
    
};

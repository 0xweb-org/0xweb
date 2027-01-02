module.exports = async ({ send, evaluate, check, delay, ready, errors, baseUrl, screenshot }) => {
    await send('Runtime.enable'); await send('Network.enable'); await send('Page.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false });
    await send('Network.setCacheDisabled',{cacheDisabled:true});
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
    check(await evaluate("document.querySelector('.connect-button > button').textContent.includes('0x1111…1111')"),'connected address');
    check(await evaluate(`(() => {
        const button = document.querySelector('.connect-button > button');
        return getComputedStyle(button).backgroundColor === 'rgb(240, 253, 244)'
            && getComputedStyle(button.firstElementChild, '::before').backgroundColor === 'rgb(16, 185, 129)'
            && !!button.querySelector('svg rect');
    })()`), 'connected wallet uses green background, status dot and card icon');
    check(await evaluate("document.querySelector('.connect-wallet').innerText.includes('Disconnect')"),'account selected');
    await evaluate("[...document.querySelectorAll('.connect-wallet button')].find(x=>x.textContent==='Disconnect').click()");await delay(300);
    check(await evaluate("document.querySelector('.connect-button > button').textContent.includes('Connect wallet')"),'disconnect resets button');
    check(await evaluate("getComputedStyle(document.querySelector('.connect-button > button')).backgroundColor !== 'rgb(240, 253, 244)'"), 'disconnect clears connected styling');
    await evaluate("[...document.querySelectorAll('.connect-wallet button')].find(x=>x.textContent==='Select').click()");await delay(300);
    check(await evaluate("window.connectControl.model.selected===window.testAccount"),'select authorized account');
    await evaluate("window.walletListeners.accountsChanged([])");await delay(300);
    check(await evaluate("!window.connectControl.model.selected"),'account revocation clears selection');
    await evaluate("window.rejectConnect=true; [...document.querySelectorAll('.connect-wallet button')].find(x=>x.textContent==='Connect').click()");await delay(300);
    check(await evaluate("window.connectControl.model.error==='Rejected' && !window.connectControl.model.busy"),'rejection shown and busy cleared');
    check(errors.length===0,JSON.stringify(errors));
    await evaluate(`window.walletListeners.accountsChanged([testAccount, '0x'+'a'.repeat(40)])`);
    await delay(200);
    await evaluate(`[...document.querySelectorAll('.connect-wallet-account button')].at(-1).click()`);
    await delay(200);
    check(await evaluate("JSON.parse(localStorage['accounts.json']).account === '0x'+'a'.repeat(40)"),'explicit second account persisted');

    await evaluate("sessionStorage.setItem('ui:preserveStorage','yes')");
    await send('Page.addScriptToEvaluateOnNewDocument',{source:`
        window.prompts = 0;
        window.announce = (rdns, accounts) => {
            window.dispatchEvent(new CustomEvent('eip6963:announceProvider', {detail:{
                info:{uuid:'new-'+rdns,rdns,name:rdns},
                provider:{
                    on(){},
                    request:async ({method})=>{
                        if(method==='eth_requestAccounts') window.prompts++;
                        if(method==='eth_accounts') {
                            await new Promise(resolve=>setTimeout(resolve,150));
                            return accounts;
                        }
                        if(method==='eth_chainId') return '0x1';
                    }
                }
            }}));
        };
        window.addEventListener('eip6963:requestProvider',()=>{
            announce('other.wallet',['0x'+'a'.repeat(40)]);
        });
    `});
    const reload = async () => {
        await send('Page.reload',{ignoreCache:true});
        await delay(300);
        await ready();
        await evaluate("window.ctrl=mask.Compo.find(window.app,'ConnectButton');ctrl.service.resolveNs=async()=>null;void 0");
    };
    await reload();
    check(await evaluate("!ctrl.model.selected"),'a different provider cannot take over the saved selection');
    await evaluate("announce('test.wallet',['0x'+'1'.repeat(40)])");
    await delay(400);
    check(await evaluate("!ctrl.model.selected && !ctrl.service.connected.provider && prompts===0"), 'no fallback to a different authorized address');
    await reload();
    await evaluate("announce('test.wallet',['0x'+'1'.repeat(40),'0x'+'A'.repeat(40)])");
    await delay(400);
    check(await evaluate("ctrl.model.selected?.toLowerCase() === '0x'+'a'.repeat(40) && ctrl.service.wallet.factory.selected.info.uuid==='new-test.wallet' && prompts===0"),'silent restoration with delayed accounts and new wallet UUID');
    await evaluate("document.querySelector('.connect-button > button').click();[...document.querySelectorAll('.connect-wallet-account button')].find(x=>x.textContent==='Disconnect').click()");
    await delay(200);
    await reload();
    await evaluate("announce('test.wallet',['0x'+'A'.repeat(40)])");
    await delay(400);
    check(await evaluate("!ctrl.model.selected && prompts===0"), 'disconnect survives reload');
    await evaluate("sessionStorage.removeItem('ui:preserveStorage'); localStorage.removeItem('accounts.json')");
    
};

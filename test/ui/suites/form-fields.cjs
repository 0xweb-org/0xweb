module.exports = async ({ send, evaluate, check, delay, ready, errors, baseUrl, screenshot }) => {
    await send('Runtime.enable'); await send('Network.enable'); await send('Page.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false });
    await send('Network.setCacheDisabled',{cacheDisabled:true});
    await send('Page.navigate',{url:`${baseUrl}/devbook/ui`}); await ready();
    check(await evaluate("document.querySelectorAll('.ui-checkbox-input').length===3 && document.querySelectorAll('.ui-switch-input').length===3"),'examples render');
    check(await evaluate("!document.querySelector('.ui-checkbox-input').checked && document.querySelector('.ui-switch-input').checked"),'initial model values');
    await evaluate("document.querySelector('.ui-checkbox span').click(); document.querySelector('.ui-switch span').click()");
    check(await evaluate("document.body.innerText.includes('Reviewed: Yes') && document.body.innerText.includes('Notifications: Off')"),'label clicks update model');
    await evaluate("window.book=mask.Compo.find(window.app,'DevBookUi'); window.book.model.accepted=false; window.book.model.notifications=true");
    check(await evaluate("!document.querySelector('.ui-checkbox-input').checked && document.querySelector('.ui-switch-input').checked"),'model updates controls');
    await evaluate("document.querySelector('.ui-checkbox-input').focus()");
    await send('Input.dispatchKeyEvent',{type:'keyDown',key:' ',code:'Space',windowsVirtualKeyCode:32});
    await send('Input.dispatchKeyEvent',{type:'keyUp',key:' ',code:'Space',windowsVirtualKeyCode:32});
    check(await evaluate("window.book.model.accepted"),'checkbox keyboard');
    await evaluate("document.querySelector('.ui-switch-input').focus()");
    await send('Input.dispatchKeyEvent',{type:'keyDown',key:' ',code:'Space',windowsVirtualKeyCode:32});
    await send('Input.dispatchKeyEvent',{type:'keyUp',key:' ',code:'Space',windowsVirtualKeyCode:32});
    check(await evaluate("!window.book.model.notifications"),'switch keyboard');
    await evaluate("document.querySelectorAll('.ui-checkbox')[1].click(); document.querySelectorAll('.ui-switch')[2].click()");
    check(await evaluate("!window.book.model.disabledUnchecked && window.book.model.disabledChecked && document.querySelectorAll('#fields input:disabled').length===5"),'disabled states unchanged');
    await send('Emulation.setDeviceMetricsOverride',{width:320,height:844,deviceScaleFactor:1,mobile:false});
    check(await evaluate("document.documentElement.scrollWidth<=innerWidth"),'mobile overflow');
    check(errors.length===0,JSON.stringify(errors));
    
};

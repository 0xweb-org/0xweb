module.exports = async ({ send, evaluate, check, delay, ready, errors, baseUrl, screenshot }) => {
    await send('Runtime.enable'); await send('Network.enable'); await send('Page.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false });
    await send('Network.setCacheDisabled',{cacheDisabled:true});
    await send('Page.navigate', { url: `${baseUrl}/devbook` });
    await ready();
    check(await evaluate("document.querySelector('h1')?.textContent === 'DevBook'"), 'DevBook renders');
    check(await evaluate("!!document.querySelector('a[href=\"/devbook/ui\"]') && !!document.querySelector('a[href=\"/devbook/tx-traces\"]')"), 'subpage links');
    await evaluate("document.querySelector('a[href=\"/devbook/tx-traces\"]').click()");
    for (let i = 0; i < 80; i++) {
        if (await evaluate("document.querySelectorAll('.tx-traces-call').length === 35")) {
            break;
        }
        await delay(100);
    }
    check(await evaluate("document.querySelectorAll('.tx-traces-call').length === 35 && !document.querySelector('.tx-traces-run')"), 'mock traces render without loading');
    check(await evaluate("document.querySelector('.tx-traces').textContent.includes('borrow') && !!document.querySelector('.tx-traces-call .DELEGATECALL')"), 'decoded nested calls');
    await send('Page.navigate', { url: `${baseUrl}/devbook/tx-traces` });
    await ready();
    check(await evaluate("document.querySelectorAll('.tx-traces-call').length === 35"), 'trace subpage supports direct loading');
    await send('Page.navigate', { url: `${baseUrl}/devbook/ui` });
    await ready();
    check(await evaluate("document.querySelector('h1')?.textContent === 'UI components'"), 'UI subpage renders');
    check(await evaluate("!document.querySelector('#app-loader')"), 'loader removed');
    check(await evaluate("(() => { const links = [...document.querySelectorAll('#explorer .ui-address-link a')]; return links.length === 3 && links[0].href === 'https://etherscan.io/address/0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48' && links[0].previousElementSibling.previousElementSibling.textContent === '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48' && links[1].previousElementSibling.previousElementSibling.textContent === '0\u00d7A0b8\u2022\u2022\u2022eB48' && links[2].href === 'https://bscscan.com/address/0x1111111111111111111111111111111111111111' && links.every(x => x.target === '_blank' && x.rel.includes('noopener')); })()"), 'explorer defaults, short addresses, chain and new-tab links');

    check(await evaluate("document.querySelector('.nav-link.active')?.textContent === 'DevBook'"), 'active navigation');
    check(await evaluate("[...document.querySelectorAll('svg path')].every(x => x.namespaceURI === 'http://www.w3.org/2000/svg')"), 'SVG namespaces');
    check(await evaluate("new Set([...document.querySelectorAll('#foundations svg path')].map(x => x.getAttribute('d'))).size === 6"), 'six distinct icons');
    check(await evaluate("document.querySelector('#buttons .ui-button').classList.contains('ui-button-primary')"), 'primary default');
    await evaluate("[...document.querySelectorAll('button')].find(x => x.textContent.includes('Read contract')).click()");
    check(await evaluate("document.body.innerText.includes('Clicks: 1')"), 'click forwarded once');
    check(await evaluate("[...document.querySelectorAll('button')].find(x => x.textContent === 'Disabled').disabled"), 'disabled state');
    await evaluate("[...document.querySelectorAll('button')].find(x => x.textContent.includes('Try loading')).click()");
    check(await evaluate("document.querySelector('[aria-busy=true]')?.disabled && !!document.querySelector('.ui-spinner')"), 'busy prevents submission');
    await delay(1700);
    check(await evaluate("!document.querySelector('[aria-busy=true]')"), 'busy resets');
    await evaluate("const field = document.querySelector('input[placeholder=\"0x...\"]'); field.value='0x1234'; field.dispatchEvent(new Event('input',{bubbles:true})); field.dispatchEvent(new Event('change',{bubbles:true}))");
    check(await evaluate("document.body.innerText.includes('Recipient: 0x1234')"), 'input binding');
    await evaluate("[...document.querySelectorAll('button')].find(x=>x.textContent.includes('Open preview')).focus(); document.activeElement.click()");
    check(await evaluate("document.querySelector('.page > dialog').open"), 'dialog opens');
    check(await evaluate("document.activeElement.getAttribute('aria-label') === 'Close dialog'"), 'dialog receives focus');
    await send('Input.dispatchKeyEvent', { type:'keyDown', key:'Tab', code:'Tab', windowsVirtualKeyCode:9 });
    await send('Input.dispatchKeyEvent', { type:'keyUp', key:'Tab', code:'Tab', windowsVirtualKeyCode:9 });
    await evaluate("document.querySelector('.nav-link').focus()");
    check(await evaluate("!document.activeElement.matches('.nav-link')"), 'modal prevents background focus');
    await evaluate("document.querySelector('.page > dialog button').focus()");
    await send('Input.dispatchKeyEvent', { type:'keyDown', key:'Escape', code:'Escape', windowsVirtualKeyCode:27 });
    await send('Input.dispatchKeyEvent', { type:'keyUp', key:'Escape', code:'Escape', windowsVirtualKeyCode:27 });
    await delay(100);
    check(await evaluate("!document.querySelector('.page > dialog').open"), 'Escape closes');
    check(await evaluate("document.activeElement.textContent.includes('Open preview')"), 'focus returns');
    await evaluate("document.querySelector('#dialogs .ui-button-danger-secondary').click()");
    check(await evaluate("document.querySelector('dialog:modal')?.textContent.includes('No data will be deleted')"), 'confirmation preview');
    await evaluate("document.querySelector('dialog:modal .ui-button-danger').click()");
    check(await evaluate("!document.querySelector('dialog:modal') && document.querySelector('#dialogs').innerText.includes('Confirmed 1')"), 'confirm action');
    await evaluate("document.querySelector('.skip-link').click()");
    check(await evaluate("document.activeElement.id === 'main-content'"), 'skip link');
    await evaluate("document.querySelector('.nav-link[href=\"/contracts\"]').click()");
    await delay(2000);
    check(await evaluate("location.pathname === '/contracts' && document.querySelector('.nav-link.active')?.textContent === 'Contracts'"), 'contracts navigation');
    await evaluate("document.querySelector('.nav-link[href=\"/devbook\"]').click()");
    await delay(1000);
    check(await evaluate("location.pathname === '/devbook'"), 'return to DevBook');
    await evaluate("document.querySelector('a[href=\"/devbook/ui\"]').click()");
    await delay(1000);
    await evaluate("window.scrollTo(0,0)");
    await screenshot('desktop');
    for (const width of [390,320]) {
        await send('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:false});
        await delay(150);
        check(await evaluate("document.documentElement.scrollWidth <= window.innerWidth"), 'no overflow at ' + width);
        if (width === 390) { await screenshot('mobile'); }
    }
    await evaluate("document.querySelector('.devbook-nav a[href$=\"#buttons\"]').click()");
    await delay(200);
    check(await evaluate("location.pathname === '/devbook/ui' && location.hash === '#buttons'"), 'section anchor preserves route');
    check(errors.length === 0, 'no browser errors: ' + JSON.stringify(errors));
    
};

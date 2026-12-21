module.exports = async ({ send, evaluate, check, ready, delay, baseUrl, screenshot, errors }) => {
    await send('Emulation.setDeviceMetricsOverride', {width:1600,height:1000,deviceScaleFactor:1,mobile:false});
    await send('Page.navigate', {url:`${baseUrl}/devbook/tx-traces`});
    await ready();
    check(await evaluate("document.querySelectorAll('.tx-traces-call').length === 30"), 'recorded trace renders');
    check(await evaluate("document.querySelector('.tx-traces-gas').textContent === '269,031' && document.querySelector('.tx-traces-gas').title === '269031'"), 'root gas displays with exact tooltip');
    check(await evaluate("document.querySelector('.tx-traces-detail-gas').textContent === '269,031'"), 'root gas in inspector');
    check(await evaluate("getComputedStyle(document.querySelector('.tx-traces-split')).flexDirection === 'row'"), 'desktop side inspector');
    check(await evaluate("[...document.querySelectorAll('.tx-traces-call')].filter(x=>getComputedStyle(x).display !== 'none').length === 2"), 'deeper levels initially collapsed');
    await evaluate("[...document.querySelectorAll('.tx-traces-tools button')].find(x=>x.textContent === 'Expand all').click()");
    check(await evaluate("[...document.querySelectorAll('.tx-traces-call')].filter(x=>getComputedStyle(x).display !== 'none').length === 30"), 'recorded tree expands');
    check(await evaluate("document.querySelector('.tx-traces-tree').scrollHeight > document.querySelector('.tx-traces-tree').clientHeight && document.querySelector('.tx-traces-split').getBoundingClientRect().height <= 550"), 'large trace scrolls inside bounded viewer');
    await evaluate("document.querySelector('.tx-traces-call[data-path=\"1.1\"]').click()");
    check(await evaluate("document.querySelector('.tx-traces-detail-gas').textContent === '241,729'"), 'selected child gas in inspector');
    check(await evaluate("document.querySelector('.tx-traces-inspector').textContent.includes('borrow') && document.querySelector('.tx-traces-inspector').textContent.includes('420000000')"), 'decoded borrow inspection');
    await screenshot('desktop');
    await evaluate("document.querySelector('.tx-traces-tools button').click()");
    check(await evaluate("[...document.querySelectorAll('.tx-traces-call')].filter(x=>getComputedStyle(x).display !== 'none').length === 0"), 'successful trace has no failed calls');
    await evaluate("document.querySelector('.tx-traces-tools button').click()");
    for (const width of [390,320]) {
        await send('Emulation.setDeviceMetricsOverride', {width,height:844,deviceScaleFactor:1,mobile:false});
        await delay(100);
        check(await evaluate("getComputedStyle(document.querySelector('.tx-traces-split')).flexDirection === 'column'"), 'bottom inspector at '+width);
        check(await evaluate("document.querySelector('.tx-traces').getBoundingClientRect().right <= innerWidth"), 'trace viewer fits at '+width);
    }
    await screenshot('mobile');
    check(errors.length === 0, JSON.stringify(errors));
};

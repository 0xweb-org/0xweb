module.exports = async ({ send, evaluate, check, delay, ready, errors, baseUrl, screenshot }) => {
    await send('Emulation.setTimezoneOverride', {timezoneId:'Europe/Berlin'});
    await send('Emulation.setDeviceMetricsOverride', {width:1440,height:1000,deviceScaleFactor:1,mobile:false});
    await send('Page.navigate', {url:baseUrl + '/devbook/ui#fields'});
    await ready();
    for (let i = 0; i < 100; i++) {
        if (await evaluate("!!document.querySelector('.block-picker-trigger')")) { break; }
        await delay(100);
    }
    await evaluate("window.page = mask.Compo.find(window.app, 'DevBookUi'); window.picker = mask.Compo.find(window.app, 'BlockPicker'); window.root = document.querySelector('.block-picker'); root.scrollIntoView({block:'center'});");
    const edit = async (selector, value) => {
        await evaluate(`var input = root.querySelector(${JSON.stringify(selector)}); input.value = ${JSON.stringify(value)}; input.dispatchEvent(new Event('input',{bubbles:true})); input.dispatchEvent(new Event('change',{bubbles:true}));`);
    };
    const open = () => evaluate("root.querySelector('.block-picker-trigger').click()");
    const apply = () => evaluate("root.querySelector('.block-picker-footer button:last-child').click()");
    check(await evaluate("picker.getValue() === 'latest' && root.querySelector('.block-picker-trigger').textContent.includes('Latest')"), 'initial model value populates picker');
    await open();
    await edit('.block-picker-block', '21948302');
    check(await evaluate("page.model.block === 'latest'"), 'draft edits do not update model');
    await apply();
    check(await evaluate("page.model.block === 21948302 && page.model.blockChanges === 1 && root.querySelector('.block-picker-trigger').textContent.includes('#21,948,302')"), 'apply emits input and updates external dualbind');
    await evaluate('page.model.block = 0');
    check(await evaluate("picker.getValue() === 0 && root.querySelector('.block-picker-trigger').textContent.includes('#0') && page.model.blockChanges === 1"), 'model updates call setter without change feedback');
    await open();
    await edit('.block-picker-block', '-1');
    await apply();
    check(await evaluate("picker.state.open && page.model.block === 0 && !!root.querySelector('[role=alert]')"), 'invalid block keeps picker open');
    await edit('.block-picker-block', 'latest');
    await apply();
    check(await evaluate("page.model.block === 'latest' && page.model.blockChanges === 2"), 'latest can be typed directly');
    await open();
    await edit('.block-picker-date', '2026-12-21T12:30:00');
    await apply();
    check(await evaluate("page.model.block instanceof Date && JSON.stringify(page.model.block) === '\"2026-12-21T11:30:00.000Z\"'"), 'local date serializes to UTC ISO');
    await open();
    check(await evaluate("root.querySelector('.block-picker-date').value === '2026-12-21T12:30' || root.querySelector('.block-picker-date').value === '2026-12-21T12:30:00'"), 'reopening retains local time');
    await evaluate("page.model.block = new Date('2026-07-21T10:30:00.000Z')");
    check(await evaluate("picker.state.date === '2026-07-21T12:30:00'"), 'external dates display local daylight-saving time');
    await edit('.block-picker-block', '123');
    await evaluate("root.querySelector('.block-picker-footer button:first-child').click()");
    check(await evaluate("page.model.block instanceof Date && !picker.state.open"), 'cancel discards draft');
    await evaluate("page.model.block = 42");
    await open();
    await screenshot('desktop');
    await send('Input.dispatchKeyEvent', {type:'keyDown', key:'Escape', code:'Escape', windowsVirtualKeyCode:27});
    check(await evaluate("!picker.state.open && document.activeElement === root.querySelector('.block-picker-trigger')"), 'Escape closes and restores focus');
    await open();
    await evaluate("document.body.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))");
    check(await evaluate('!picker.state.open'), 'outside pointer closes');
    await send('Emulation.setDeviceMetricsOverride', {width:390,height:844,deviceScaleFactor:1,mobile:false});
    await open();
    await evaluate("root.scrollIntoView({block:'center'})");
    await screenshot('mobile');
    check(await evaluate("root.querySelector('.block-picker-overlay').getBoundingClientRect().right <= innerWidth"), 'popover fits mobile viewport');
    check(errors.length === 0, JSON.stringify(errors));
};

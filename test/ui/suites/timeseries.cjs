module.exports = async ({ send, evaluate, check, delay, ready, errors, baseUrl, screenshot }) => {
    await send('Emulation.setTimezoneOverride', { timezoneId: 'Europe/Berlin' });
    await send('Page.addScriptToEvaluateOnNewDocument', { source: `
        const originalFetch = window.fetch;
        window.timelineRequests = [];
        window.fetch = (input, options) => {
            const url = new URL(input, location.href);
            if (url.pathname === '/api/config') {
                return Promise.resolve(new Response(JSON.stringify({web3:{eth:{chainId:1}}})));
            }
            if (!url.pathname.startsWith('/api/c/timeline/')) {
                return originalFetch(input, options);
            }
            timelineRequests.push({path:decodeURIComponent(url.pathname), params:Object.fromEntries(url.searchParams)});
            return new Promise(resolve => {
                window.finishTimeline = () => resolve(new Response(JSON.stringify(window.timelineError ? {message:'Archive RPC unavailable'} : window.timelineResult ?? [
                    {block:{number:1,timestamp:1797000000},value:'123456789012345678901',error:null},
                    {block:{number:2,timestamp:1797021600},value:null,error:{message:'Historical state unavailable'}},
                    {block:{number:3,timestamp:1797043200},value:'124456789012345678901',error:null}
                ]), {status:window.timelineError ? 500 : 200}));
            });
        };
    ` });
    const until = async expression => {
        for (let i = 0; i < 150; i++) {
            if (await evaluate(expression)) { return; }
            await delay(100);
        }
        throw new Error('Timed out: ' + expression + '; ' + await evaluate('JSON.stringify({requests:window.timelineRequests, text:document.body.innerText})'));
    };
    await send('Page.navigate', { url: baseUrl + '/devbook/timeseries' });
    await ready();
    await until('timelineRequests.length === 1');
    await evaluate("window.viewer = mask.Compo.find(window.app, 'TimelineChartViewer'); void 0");
    check(await evaluate("timelineRequests[0].params.interval === '6h' && new Date(timelineRequests[0].params.to) - new Date(timelineRequests[0].params.from) === 7 * 86400000"), 'auto-load defaults to seven days and six hours');
    check(await evaluate("timelineRequests[0].path.includes('0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48') && timelineRequests[0].path.includes('totalSupply()') && timelineRequests[0].params.chain === 'eth'"), 'USDC ABI and chain sent');
    check(await evaluate("document.querySelector('.timeline-viewer button').disabled"), 'loading disables refresh');
    await evaluate('finishTimeline()');
    await until("!!document.querySelector('.apexcharts-svg')");
    check(await evaluate("viewer.model.failures.length === 1 && viewer.model.points[0].value === '123456789012345678901'"), 'exact values and sample failures retained');
    check(await evaluate("mask.Compo.find(window.app, 'TimelineChart').chart.w.config.series[0].data[1].y === null"), 'failed sample plots a gap');
    check(await evaluate("mask.Compo.find(window.app, 'TimelineChart').chart.w.config.tooltip.y.formatter(0, {seriesIndex:0,dataPointIndex:0}) === '123456789012345678901'"), 'tooltip uses exact integer');
    check(await evaluate("document.querySelector('.timeline-scale-control select').selectedOptions[0].textContent === mask.Compo.find(window.app, 'TimelineChart').model.scales[0].autoLabel && document.querySelector('.timeline-scale-control select').value === 'auto' && !document.querySelector('.timeline-scale-control select').selectedOptions[0].textContent.includes('Auto')"), 'automatic picker displays resolved decimals while retaining automatic mode');
    check(await evaluate("document.querySelector('.ui-date-range-to').closest('label').querySelector('.ui-field-hint').textContent === '7d'"), 'selected duration appears below To');
    await screenshot('timeseries');
    const edit = async (selector, value) => evaluate(`var input = document.querySelector(${JSON.stringify(selector)}); input.value = ${JSON.stringify(value)}; input.dispatchEvent(new Event('input',{bubbles:true})); input.dispatchEvent(new Event('change',{bubbles:true}));`);
    await edit('.ui-date-range-from', '2026-12-01T12:00:00');
    await edit('.ui-date-range-to', '2026-12-02T12:00:00');
    check(await evaluate("document.querySelector('.ui-date-range-to').closest('label').querySelector('.ui-field-hint').textContent === '24h'"), 'duration hint updates when dates change');
    await edit('.timeline-interval', '2h');
    await evaluate("document.querySelector('.timeline-viewer button').click()");
    await until('timelineRequests.length === 2');
    check(await evaluate("timelineRequests[1].params.from === '2026-12-01T11:00:00.000Z' && timelineRequests[1].params.interval === '2h'"), 'dualbind edits send local dates as UTC ISO');
    await evaluate('window.timelineResult = []; finishTimeline()');
    await until("document.querySelector('.timeline-viewer').textContent.includes('No samples returned')");
    check(await evaluate("!document.querySelector('.apexcharts-svg')"), 'empty refresh removes old chart');
    await edit('.timeline-interval', '0h');
    await evaluate("document.querySelector('.timeline-viewer button').click()");
    check(await evaluate("timelineRequests.length === 2 && viewer.model.error.includes('positive interval')"), 'invalid interval blocks request');
    await edit('.timeline-interval', '6h');
    await edit('.ui-date-range-from', '2026-12-03T12:00:00');
    check(await evaluate("document.querySelector('.ui-date-range-to').value === '2026-12-04T12:00'"), 'later start moves To forward one day');
    check(await evaluate("Array.from(document.querySelector('.ui-date-range-preset').options, x => x.value).join(',') === ',7d,30d,3months'"), 'timeline has independent range presets');
    await edit('.ui-date-range-preset', '3months');
    check(await evaluate("Date.parse(viewer.model.range.to) - Date.parse(viewer.model.range.from) === 93 * 86400000 && viewer.model.interval === '6h'"), 'three months use parsed duration and preserve sampling interval');
    await edit('.ui-date-range-from', '2026-12-04T12:00:00');
    await evaluate("document.querySelector('.timeline-viewer button').click()");
    check(await evaluate("timelineRequests.length === 2 && viewer.model.error.includes('earlier')"), 'equal dates block request');
    await edit('.ui-date-range-from', '2026-12-01T12:00:00');
    await evaluate("document.querySelector('.timeline-viewer button').click()");
    await until('timelineRequests.length === 3');
    await evaluate('window.timelineError = true; finishTimeline()');
    await until("viewer.model.error === 'Archive RPC unavailable'");
    check(await evaluate('!viewer.model.busy'), 'HTTP error releases busy state');
    await send('Emulation.setDeviceMetricsOverride', { width:390, height:844, deviceScaleFactor:1, mobile:false });
    await screenshot('timeseries-mobile');
    check(await evaluate("document.querySelector('.timeline-controls').getBoundingClientRect().right <= innerWidth"), 'controls fit mobile');
    await send('Emulation.setDeviceMetricsOverride', { width:1280, height:900, deviceScaleFactor:1, mobile:false });
    await evaluate(`
        window.timelineError = false;
        window.timelineResult = [
            {block:{number:1,timestamp:1766534400},value:'0x' + '1'.repeat(40),error:null},
            {block:{number:2,timestamp:1769212800},value:'0x' + '2'.repeat(40),error:null},
            {block:{number:3,timestamp:1771891200},value:null,error:{message:'Historical state unavailable'}},
            {block:{number:4,timestamp:1774569600},value:'0x' + '1'.repeat(40),error:null}
        ];
        document.querySelector('a[href="/devbook/timeseries/pauser"]').click();
    `);
    await until('timelineRequests.length === 4');
    await evaluate("window.viewer = mask.Compo.findAll(window.app, 'TimelineChartViewer').find(item => item.abi.name === 'pauser'); void 0");
    check(await evaluate("timelineRequests[3].path.includes('pauser()') && timelineRequests[3].params.interval === '1month'"), 'pauser subpage loads address ABI with monthly interval');
    check(await evaluate("new Date(timelineRequests[3].params.to).getFullYear() - new Date(timelineRequests[3].params.from).getFullYear() === 1 && new Date(timelineRequests[3].params.to).getMonth() === new Date(timelineRequests[3].params.from).getMonth()"), 'pauser defaults to a twelve-month date range');
    await evaluate('finishTimeline()');
    await until("!!document.querySelector('.apexcharts-svg')");
    await evaluate("window.snapshot = mask.Compo.find(viewer, 'TimelineChart'); void 0");
    check(await evaluate("snapshot.chart.w.config.chart.type === 'scatter' && snapshot.chart.w.config.series[0].data.length === 3 && snapshot.chart.w.config.yaxis[0].show === false"), 'addresses render as snapshot markers with hidden numeric axis and failed samples omitted');
    check(await evaluate("snapshot.chart.w.config.markers.discrete[0].fillColor === snapshot.chart.w.config.markers.discrete[2].fillColor && snapshot.chart.w.config.markers.discrete[0].fillColor !== snapshot.chart.w.config.markers.discrete[1].fillColor"), 'repeated addresses share colors');
    check(await evaluate("snapshot.chart.w.config.tooltip.custom({dataPointIndex:0}).textContent.includes('0x' + '1'.repeat(40))"), 'snapshot tooltip includes full address');
    check(await evaluate("snapshot.chart.w.config.tooltip.custom({dataPointIndex:0}).querySelector('strong').textContent === 'pauser' && snapshot.chart.w.config.tooltip.custom({dataPointIndex:0}).querySelector('.timeline-snapshot-tooltip-value').textContent === '0x' + '1'.repeat(40)"), 'snapshot tooltip labels pauser and preserves the complete address');
    await evaluate("snapshot.chart.w.config.chart.events.dataPointSelection(null, null, {dataPointIndex:1})");
    await until("!!document.querySelector('.timeline-snapshot-detail .ui-address-link')");
    check(await evaluate("document.querySelector('.timeline-snapshot-detail').textContent.includes('0x' + '2'.repeat(40)) && document.querySelector('.timeline-snapshot-detail a').href.includes('etherscan.io/address/')"), 'selected snapshot shows address controls and block');
    await evaluate("snapshot.chart.w.config.chart.events.dataPointSelection(null, null, {dataPointIndex:0})");
    check(await evaluate("document.querySelector('.timeline-snapshot-detail').textContent.includes('0x' + '1'.repeat(40))"), 'selecting another snapshot updates the address');
    await screenshot('pauser-snapshots');
    await send('Emulation.setDeviceMetricsOverride', { width:390, height:844, deviceScaleFactor:1, mobile:false });
    await screenshot('pauser-mobile');
    check(await evaluate('document.documentElement.scrollWidth <= innerWidth'), 'snapshot details fit mobile width');
    await send('Emulation.setDeviceMetricsOverride', { width:1440, height:1000, deviceScaleFactor:1, mobile:false });
    await evaluate(`
        window.timelineResult = [
            {block:{number:1,timestamp:1766534400},value:{cash:'123456789012345678901',managed:'0',lastChangeBlock:'21000000',assetManager:'0x' + '1'.repeat(40)},error:null},
            {block:{number:2,timestamp:1769212800},value:['124456789012345678901','1000000000000000','21001000','0x' + '2'.repeat(40)],error:null},
            {block:{number:3,timestamp:1771891200},value:null,error:{message:'Historical state unavailable'}}
        ];
        document.querySelector('a[href="/devbook/timeseries/balancer"]').click();
    `);
    await until('timelineRequests.length === 5');
    check(await evaluate("timelineRequests[4].path.includes('getPoolTokenInfo') && timelineRequests[4].params.interval === '1month' && timelineRequests[4].params.arg0 === '0x5c6ee304399dbdb9c8ef030ab642b10820db8f56000200000000000000000014' && timelineRequests[4].params.arg1 === '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2'"), 'Balancer example sends supplied pool and token with monthly sampling');
    await evaluate("window.balancerViewer = mask.Compo.findAll(window.app, 'TimelineChartViewer').find(item => item.abi.name === 'getPoolTokenInfo'); window.mixed = mask.Compo.find(balancerViewer, 'TimelineChart'); finishTimeline(); void 0");
    await until('mixed.chart != null && !balancerViewer.model.busy');
    check(await evaluate("mixed.chart.w.config.series.map(s => s.name).join(',') === 'cash,managed,lastChangeBlock,assetManager' && mixed.chart.w.config.series.map(s => s.type).join(',') === 'line,line,line,scatter'"), 'all four fields render as three lines and one scatter series');
    check(await evaluate("mixed.chart.w.config.yaxis.length === 4 && mixed.chart.w.config.yaxis[2].title.text === 'lastChangeBlock ×10⁶' && mixed.chart.w.config.yaxis[3].show === false"), 'numeric fields have separate labeled scales and snapshots have a hidden scale');
    check(await evaluate("mixed.chart.w.config.series[1].data[0].y === 0 && mixed.chart.w.config.series[2].data[1].y === 21.001 && mixed.chart.w.config.series.every(s => s.data[2].y === null)"), 'named and positional results preserve zeros and failed-sample gaps');
    check(await evaluate("mixed.chart.w.config.tooltip.custom({dataPointIndex:0}).textContent.includes('123456789012345678901') && mixed.chart.w.config.tooltip.custom({dataPointIndex:0}).textContent.includes('assetManager') && mixed.chart.w.config.tooltip.custom({dataPointIndex:0}).textContent.includes('0x' + '1'.repeat(40))"), 'mixed tooltip shows every field with exact integers and full address');
    await evaluate("mixed.chart.w.config.chart.events.dataPointSelection(null, null, {seriesIndex:3,dataPointIndex:1})");
    check(await evaluate("mixed.model.fields.length === 4 && mixed.model.fields[3].name === 'assetManager' && mixed.model.fields[3].value === '0x' + '2'.repeat(40)"), 'selecting an address marker displays all mixed fields');
    await evaluate("window.detail = mixed.element.parentElement.querySelector('.timeline-snapshot-detail'); void 0");
    check(await evaluate("detail.querySelectorAll('.ui-bigint-label').length === 3 && detail.querySelectorAll('.ui-address-link').length === 1 && detail.querySelectorAll('.timeline-detail-meta svg').length === 2"), 'selected details use bigint/address components and time/block icons');
    check(await evaluate("Array.from(detail.querySelectorAll('.ui-bigint-value')).map(el=>el.textContent).join(',') === '124456789012345678901,1000000000000000,21001000'"), 'selected bigint labels preserve all exact values');
    await evaluate("detail.querySelectorAll('.ui-bigint-units button')[1].click(); mixed.chart.w.config.chart.events.dataPointSelection(null,null,{seriesIndex:0,dataPointIndex:0});");
    check(await evaluate("detail.querySelector('.ui-bigint-value').textContent === '123456789012345678901' && detail.querySelector('.ui-address-link-address').textContent === '0x'+'1'.repeat(40) && detail.querySelectorAll('.ui-bigint-value')[1].textContent === '0'"), 'selecting a numeric point updates all fields and resets units without losing zero');
    check(await evaluate("mixed.chart.w.config.yaxis[0].title.text === 'cash ×10¹⁸' && mixed.chart.w.config.series[0].data[0].y === 123.45678901234568"), 'automatic engineering multiplier scales before plotting');
    await edit('.timeline-scale-control select', '0');
    await until("mixed.chart?.w.config.yaxis[0].title.text === 'cash'");
    check(await evaluate("mixed.chart.w.config.series[0].data[0].y === Number('123456789012345678901') && mixed.chart.w.config.yaxis[2].title.text === 'lastChangeBlock ×10⁶'"), 'raw override affects only its field');
    await edit('.timeline-scale-control select', 'custom');
    await edit('.timeline-scale-control input', '256');
    check(await evaluate("mixed.model.scales[0].error.includes('0 to 255')"), 'invalid custom decimals show validation');
    await edit('.timeline-scale-control input', '6');
    await until("mixed.chart?.w.config.yaxis[0].title.text === 'cash ×10⁶'");
    check(await evaluate("mixed.chart.w.config.tooltip.custom({dataPointIndex:0}).textContent.includes('123,456.79B ×10⁶') && mixed.model.fields[0].display === '123,456.79B ×10⁶' && mixed.model.fields[0].value === '123456789012345678901'"), 'custom decimals update tooltip and selected details with humanised values and exact raw integers');
    await edit('.timeline-scale-control select', '18');
    await until("mixed.chart?.w.config.yaxis[0].title.text === 'cash ×10¹⁸'");
    await evaluate('mixed.setData(mixed.points, mixed.abi); void 0');
    await until('mixed.chart != null');
    check(await evaluate("mixed.model.scales[0].mode === '18' && mixed.chart.w.config.series[0].data[0].y === 123.45678901234568"), 'refreshing the same ABI retains field overrides');
    await evaluate('mixed.chart.w.config.chart.events.dataPointSelection(null,null,{seriesIndex:0,dataPointIndex:0});');
    check(await evaluate("mixed.element.parentElement.querySelector('.timeline-scale-caption').textContent === 'Decimals' && mixed.element.parentElement.querySelector('.timeline-scale-controls').getBoundingClientRect().top >= mixed.element.getBoundingClientRect().bottom"), 'decimals controls appear beneath the chart with a caption');
    check(await evaluate("Array.from(mixed.element.parentElement.querySelectorAll('.timeline-scale-marker')).every((marker,i) => {const expected=document.createElement('span'); expected.style.backgroundColor=mixed.chart.w.config.colors[i]; return marker.style.backgroundColor === expected.style.backgroundColor;})"), 'decimal field markers match chart colors');
    check(await evaluate("getComputedStyle(mixed.element.parentElement.querySelector('.ui-inline-select')).borderBottomStyle === 'dotted' && getComputedStyle(mixed.element.parentElement.querySelector('.ui-inline-select')).fontSize === '12px'"), 'reusable picker uses compact dotted label styling');
    await screenshot('balancer-mixed');
    await evaluate("window.tooltipPreview = mixed.chart.w.config.tooltip.custom({dataPointIndex:0}); Object.assign(tooltipPreview.style, {position:'fixed',left:'200px',top:'200px',background:'white',border:'1px solid #ddd',zIndex:'10000'}); document.body.appendChild(tooltipPreview); void 0");
    check(await evaluate("tooltipPreview.querySelectorAll('.timeline-tooltip-meta svg').length === 2 && tooltipPreview.querySelectorAll('.timeline-tooltip-marker').length === 4"), 'tooltip shows time/block icons and four field markers');
    check(await evaluate("Array.from(tooltipPreview.querySelectorAll('.timeline-tooltip-marker')).every((marker,i) => {const expected=document.createElement('span'); expected.style.backgroundColor=mixed.chart.w.config.colors[i]; return marker.style.backgroundColor===expected.style.backgroundColor;})"), 'tooltip field markers match chart series colors');
    check(await evaluate("getComputedStyle(tooltipPreview.querySelector('.syntax-number')).color === 'rgb(5, 80, 174)' && getComputedStyle(tooltipPreview.querySelector('.timeline-tooltip-address')).color === 'rgb(34, 134, 58)'"), 'numbers are syntax blue and addresses syntax green');
    check(await evaluate("getComputedStyle(tooltipPreview.querySelector('.timeline-tooltip-address')).whiteSpace === 'nowrap' && tooltipPreview.querySelector('.timeline-tooltip-address').scrollWidth <= tooltipPreview.clientWidth"), 'full address fits desktop tooltip without wrapping');
    await screenshot('balancer-tooltip');
    await evaluate('tooltipPreview.remove()');
    await send('Emulation.setDeviceMetricsOverride', { width:390, height:844, deviceScaleFactor:1, mobile:false });
    await screenshot('balancer-mobile');
    check(await evaluate('document.documentElement.scrollWidth <= innerWidth'), 'mixed chart and argument inputs fit mobile width');
    await evaluate(`
        window.argumentInput = mixed.element.closest('.timeline-viewer').querySelectorAll('.timeline-argument')[1];
        argumentInput.value = 'invalid'; argumentInput.dispatchEvent(new Event('input',{bubbles:true}));
        mixed.element.closest('.timeline-viewer').querySelector('button').click();
    `);
    check(await evaluate("timelineRequests.length === 5 && balancerViewer.model.error.includes('address')"), 'invalid editable token blocks the request');
    await evaluate(`
        mixed.setData([{block:{number:1,timestamp:1766534400},value:{amount:'90071992547409931234',config:{controller:'0x' + '1'.repeat(40),enabled:false}},error:null}], {
            type:'function',name:'position',outputs:[{name:'position',type:'tuple',components:[
                {name:'amount',type:'uint256'},
                {name:'config',type:'tuple',components:[{name:'controller',type:'address'},{name:'enabled',type:'bool'}]}
            ]}]
        }); void 0;
    `);
    await until("mixed.chart != null && mixed.chart.w.config.series[0].name === 'position.amount'");
    check(await evaluate("mixed.chart.w.config.series.map(s => s.name).join(',') === 'position.amount,position.config.controller,position.config.enabled' && mixed.chart.w.config.tooltip.custom({dataPointIndex:0}).textContent.includes('90071992547409931234') && mixed.chart.w.config.tooltip.custom({dataPointIndex:0}).textContent.includes('false')"), 'nested tuple components flatten recursively without losing integers or false booleans');
    await evaluate("mixed.setData([{block:{number:1,timestamp:1766534400},value:'42',error:null}],{type:'function',name:'count',outputs:[{type:'uint256'}]}); void 0");
    await until("mixed.chart != null && mixed.model.scales[0].name === 'count'");
    check(await evaluate("mixed.element.parentElement.querySelector('.ui-inline-select').selectedOptions[0].textContent === 'Raw' && mixed.model.scales[0].mode === 'auto'"), 'automatic unscaled values display Raw');
    check(errors.length === 0, JSON.stringify(errors));
};

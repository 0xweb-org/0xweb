module.exports = async ({ send, evaluate, check, delay, ready, errors, baseUrl, screenshot }) => {
    await send('Emulation.setDeviceMetricsOverride', {width:1440,height:1000,deviceScaleFactor:1,mobile:false});
    await send('Page.addScriptToEvaluateOnNewDocument', {source:`
        const previousFetch = window.fetch;
        window.calls = []; window.sockets = [];
        const address = '0x'+'1'.repeat(40);
        const topic = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';
        window.makeLog = (i) => ({address,blockHash:'0x'+String(i).padStart(64,'0'),blockNumber:100+i,logIndex:i,transactionHash:'0x'+String(i).padStart(64,'0'),blockTimestamp:1798000000,topics:[topic,'0x'+'2'.repeat(40).padStart(64,'0'),'0x'+'3'.repeat(40).padStart(64,'0')],data:'0x'+(1000000n).toString(16).padStart(64,'0')});
        const NativeWebSocket = window.WebSocket;
        window.WebSocket = class extends EventTarget {
            static OPEN = 1;
            static CONNECTING = 0;
            readyState = 0;
            constructor(url, protocols) {
                super();
                if (url !== 'wss://test.invalid') { return new NativeWebSocket(url, protocols); }
                if (protocols != null) { throw new Error('Unexpected browser WebSocket protocols'); }
                this.url = url;
                sockets.push(this);
                setTimeout(() => { this.readyState = 1; this.dispatchEvent(new Event('open')); }, 10);
            }
            send(message) {
                const data = this.last = JSON.parse(message);
                if (window.rejectLive && data.method === 'eth_subscribe') {
                    setTimeout(() => this.receive({jsonrpc:'2.0', id:data.id, error:{code:-32601,message:'Unsupported'}}), 5);
                    return;
                }
                const result = data.method === 'eth_chainId' ? (window.rpcChain || '0x1') : data.method === 'eth_subscribe' ? 'sub' : true;
                setTimeout(() => this.receive({jsonrpc:'2.0', id:data.id, result}), 5);
            }
            receive(data) { this.dispatchEvent(new MessageEvent('message', {data: JSON.stringify(data)})); }
            close() { this.readyState=3; this.dispatchEvent(new Event('close')); }
            emit(log) { this.receive({method:'eth_subscription',params:{subscription:'sub',result:log}}); }
        };
        window.fetch = (input, options) => {
            const url = new URL(input, location.href); let result;
            if(url.pathname==='/api/config') {result={web3:{eth:{chainId:1,endpoints:location.search.includes('noWs')?[]:[{url:'wss://test.invalid'}]}},blockchainExplorer:{eth:{url:'https://etherscan.io'}}};}
            else if(url.pathname.startsWith('/api/c/info/')) {result={files:[]};}
            else if(url.pathname==='/api/c/list') {result=[{name:'Token',address,platform:'eth'}];}
            else if(url.pathname.startsWith('/api/c/abi/')) {result=['Transfer','Approval'].map(name=>({type:'event',name,anonymous:false,inputs:[{name:'from',type:'address',indexed:true},{name:'to',type:'address',indexed:true},{name:'value',type:'uint256',indexed:false}]}));}
            else if(url.pathname.startsWith('/api/c/events-summary/')) {
                const args = window.summaryArgs = JSON.parse(options.body);
                const from = Date.parse(url.searchParams.get('from'))/1000;
                const to = Date.parse(url.searchParams.get('to'))/1000;
                const interval = args.interval==='1d' ? 86400 : 3600;
                const size = Math.ceil((to-from)/interval);
                const series = ['Transfer','Approval'].map((event,index) => {
                    const counts = Array.from({length:size}, (_,i) => index ? i%7 * 700 : 8000 + i%13 * 1400);
                    return {event,signature:event+'(address,address,uint256)',counts,total:counts.reduce((a,b)=>a+b,0)};
                });
                const summary = {from,to,interval,series,total:series[0].total+series[1].total};
                const progress = {type:'progress', summary, blocks:{loaded:25,total:100},timeLeftSeconds:8,cached:500000,fetched:0};
                const encoder = new TextEncoder();
                const body = new ReadableStream({start(controller) {
                    const line = JSON.stringify(progress) + String.fromCharCode(10);
                    controller.enqueue(encoder.encode(line.slice(0,20)));
                    controller.enqueue(encoder.encode(line.slice(20)));
                    window.finishStream = () => {
                        if (window.holdSummary!=='interrupted') {
                            controller.enqueue(encoder.encode(JSON.stringify({...progress,type:'completed',blocks:{loaded:100,total:100}})));
                        }
                        controller.close();
                    };
                    if (!window.holdSummary) { window.finishStream(); return; }
                    window.streamAborted=false;
                    options.signal.addEventListener('abort',()=>{window.streamAborted=true;controller.error(options.signal.reason)}, {once:true});
                }});
                return Promise.resolve(new Response(body,{headers:{'Content-Type':'application/x-ndjson'}}));
            }
            else if(url.pathname.startsWith('/api/c/events-parsed/')) {
                const { abi, event, params, stream, max } = JSON.parse(options.body);
                if (stream) {throw new Error('Detailed logs must stay paginated');}
                calls.push({...Object.fromEntries(url.searchParams), method:options.method, abi, event, params, max});
                if(window.failHistory) {return Promise.resolve(new Response(JSON.stringify({message:'RPC unavailable'}),{status:500}));}
                const older = makeLog(1);
                older.topics[0] = '0x8c5be1e5ebec7d5bd14f71427d1e84f3dd0314c0f7b2291e5b200ac8c7c3b925';
                const end = Date.parse(calls.at(-1).to) / 1000;
                older.blockTimestamp = end - 3600;
                const recent = {...makeLog(2), blockTimestamp:end - (calls.length <= 2 ? 600 : 60)};
                const parsed = ({blockTimestamp, ...raw}, abiIndex) => ({
                    blockNumber:raw.blockNumber, logIndex:raw.logIndex, transactionHash:raw.transactionHash, blockTimestamp, topic0:raw.topics[0], event:abi[abiIndex].name,
                    arguments:[{value:'0x'+'2'.repeat(40)}, {value:'0x'+'3'.repeat(40)}, {value:'1234567'}]
                });
                result=url.searchParams.has('cursor')?{logs:[parsed(older,1),parsed(recent,0)],next:null,scanned:{fromBlock:1,toBlock:99}}:{logs:[parsed(recent,0)],next:'older',scanned:{fromBlock:100,toBlock:200}};
                if (window.unknownHistory) {
                    result.logs = [{...parsed(recent,0), event:'<unknown>', arguments:null, params:null, log:recent}];
                }
            } else {return previousFetch(input,options);}
            return Promise.resolve(new Response(JSON.stringify(result),{status:200}));
        };
    `});
    const until = async expression => {
        for(let i=0;i<120;i++) {if(await evaluate(expression)) {return;} await delay(100);}
        throw new Error('Timed out: '+expression+' '+JSON.stringify(errors)+' '+await evaluate("JSON.stringify({sockets:sockets.map(x=>({state:x.readyState,last:x.last})),active:mask.Compo.find(window.app,'ContractEventsPage')?.active,live:mask.Compo.find(window.app,'ContractEventsPage')?.model.live,path:location.pathname})"));
    };
    const edit = async (selector, value) => evaluate(`var input=document.querySelector(${JSON.stringify(selector)}); input.value=${JSON.stringify(value)}; input.dispatchEvent(new Event('input',{bubbles:true})); input.dispatchEvent(new Event('change',{bubbles:true}));`);
    await send('Page.navigate',{url:baseUrl+'/contract/Token/events?chain=eth'});
    await ready();
    await until("document.querySelectorAll('.events-entry').length===1");
    check(await evaluate("!document.querySelector('.events-live') && !sockets.length"), 'history does not subscribe');
    check(await evaluate("calls.length===1 && calls[0].chain==='eth' && calls[0].from.endsWith('Z') && calls[0].event==='*' && !calls[0].params && !calls[0].topics"),'initial history request uses API and ISO dates');
    check(await evaluate(`(() => {
        const preview = document.querySelector('.events-preview');
        return preview.textContent.includes('from=0x2222…2222, to=0x3333…3333, value=1.234567 ×10⁶')
            && preview.title.includes('0x' + '2'.repeat(40)) && preview.title.includes('1234567')
            && getComputedStyle(preview.querySelector('.events-number')).color !== getComputedStyle(preview.querySelector('.events-key')).color;
    })()`), 'history preview shortens addresses, scales uint256 and retains raw values');
    await evaluate("document.querySelector('.events-summary').click()");
    check(await evaluate("calls[0].method==='POST' && calls[0].max.logs===200 && calls[0].max.blocks===1000 && calls[0].abi.map(x=>x.name).join(',')==='Transfer,Approval'"),'history posts the previously loaded event ABI and page limits');
    check(await evaluate("document.querySelector('.events-entry').textContent.includes('1234567') && document.querySelectorAll('.events-detail .ui-address-link').length===2"),'history uses returned arguments without re-decoding the raw data');
    check(await evaluate("!document.querySelector('.events-entry').textContent.includes('Raw topics and data')"), 'decoded history does not advertise unavailable raw data');
    await screenshot('desktop');
    await until("document.querySelectorAll('.heat-cell').length>200");
    check(await evaluate("summaryArgs.stream && summaryArgs.interval==='auto' && document.querySelectorAll('.events-entry').length===1"), 'millions of events use only aggregate cells and a single detail page');
    check(await evaluate(`(() => {
        document.querySelector('.events-previous').click();
        const table = document.querySelector('.events-list');
        const spinner = table.querySelector('.events-loading .ui-loading')?.getBoundingClientRect();
        const rect = table.getBoundingClientRect();
        return spinner?.height > 0 && Math.abs(spinner.left + spinner.width / 2 - rect.left - rect.width / 2) < 2
            && !table.querySelector('.events-entry').offsetHeight;
    })()`), 'pending log page shows a centered spinner in place of previous rows');
    await until("document.querySelectorAll('.events-entry').length===2");
    check(await evaluate("calls[1].cursor==='older' && document.querySelector('.events-newer').offsetHeight && document.querySelector('.events-footer').innerText.includes('No more')"),'older cursor replaces page and enables newer navigation');
    check(await evaluate("!document.querySelector('.events-loading')?.offsetHeight && document.querySelector('.events-entry').offsetHeight > 0"), 'loaded rows replace the spinner');
    await screenshot('history');
    await evaluate(`window.previousSummary = summaryArgs;
        window.dates = () => Array.from(document.querySelectorAll('.events-filters input[type=datetime-local]'), el => el.value).join(',');
        window.previousDates = dates();
        document.querySelector('.heat-label[title^="Approval("]').click()`);
    check(await evaluate(`document.querySelector('.events-selector').value === 'Approval(address,address,uint256)'
        && dates() === previousDates && calls.length === 2 && summaryArgs === previousSummary
        && document.querySelectorAll('.events-entry').length === 2`), 'event label only preselects the filter without changing dates or loading results');
    await evaluate(`document.querySelector('.heat-label[title^="Transfer("]').click()`);
    await until("document.querySelectorAll('.events-parameter').length===3");
    await edit('.events-parameter','invalid');
    await evaluate("document.querySelector('.events-load button, button.events-load').click()");
    check(await evaluate("calls.length===2 && document.querySelector('.contract-events-page').textContent.includes('Correct the parameter')"),'invalid parameter prevents request');
    await edit('.events-parameter','0x'+'2'.repeat(40));
    await evaluate("document.querySelector('.events-load button, button.events-load').click()");
    await until('calls.length===3 && !mask.Compo.find(window.app,"ContractEventsPage").model.busy');
    check(await evaluate("calls[2].event==='Transfer(address,address,uint256)' && calls[2].params.from==='0x'+'2'.repeat(40) && !calls[2].topics"),'history sends a signature and decoded indexed parameters');
    await evaluate("var field=document.querySelectorAll('.events-parameter')[2]; field.value='99'; field.dispatchEvent(new Event('change',{bubbles:true})); document.querySelector('.events-load button, button.events-load').click()");
    await until('calls.length===4 && !mask.Compo.find(window.app,"ContractEventsPage").model.busy');
    check(await evaluate("document.querySelectorAll('.events-entry').length===0 && !!document.querySelector('.events-previous') && Object.keys(calls[3].params).join(',')==='from'"),'non-indexed parameter filters decoded results locally without exhausting cursor');
    check(await evaluate("summaryArgs.values[2]==='99'"),'summary applies the same non-indexed value filter');
    check(await evaluate("document.querySelector('.ui-date-range-preset').value==='7d' && document.querySelector('.ui-date-range-end .ui-field-hint').innerText==='7d'"), 'default week shows preset and duration');
    await edit('.ui-date-range-to','2000-01-01T00:00');
    check(await evaluate("document.querySelector('.ui-date-range-from').value==='1999-12-31T00:00' && document.querySelector('.ui-date-range-preset').value==='1d'"), 'earlier end moves start back one day');
    await edit('.ui-date-range-from','2000-02-01T12:34');
    check(await evaluate("document.querySelector('.ui-date-range-to').value==='2000-02-02T12:34'"), 'later start moves end forward one day');
    for (const [days, date] of [['30','2000-01-03'],['7','2000-01-26'],['1','2000-02-01']]) {
        await edit('.ui-date-range-preset', days + 'd');
        check(await evaluate(`mask.Compo.find(window.app,'ContractEventsPage').model.range.from==='${date}T12:34' && document.querySelector('.ui-date-range-from').value==='${date}T12:34' && document.querySelector('.ui-date-range-to').value==='2000-02-02T12:34'`), days + ' day preset preserves end');
    }
    await edit('.ui-date-range-to','2000-02-03T12:34');
    check(await evaluate("document.querySelector('.ui-date-range-preset').value==='' && document.querySelector('.ui-date-range-end .ui-field-hint').innerText==='2d'"), 'custom duration follows edits');
    await edit('.ui-date-range-to','2099-01-01T00:00');
    await evaluate("document.querySelector('.events-load button, button.events-load').click()");
    check(await evaluate("calls.length===4 && document.querySelector('.contract-events-page').textContent.includes('Select valid dates')"),'future date range is rejected');
    await evaluate("window.unknownHistory=true; document.querySelector('.events-filter-actions button:last-child').click()");
    await until("document.querySelectorAll('.events-entry').length===1");
    await until("summaryArgs.event==='*' && document.querySelectorAll('.heat-cell').length>200");
    check(await evaluate("document.querySelector('.events-name strong').textContent==='<unknown>' && document.querySelector('.events-detail pre').textContent.includes('topics')"), 'wildcard history shows unknown events with original topics');
    await evaluate("window.failHistory=true; document.querySelector('.events-previous button, button.events-previous').click()");
    await until("document.querySelector('.contract-events-page').textContent.includes('RPC unavailable')");
    check(await evaluate("document.querySelectorAll('.events-entry').length===1 && !!document.querySelector('.events-previous')"),'older request failure preserves rows and retry cursor');
    await evaluate("window.failHistory=false; window.unknownHistory=false; window.holdSummary=true; document.querySelector('.events-range').click()");
    await until("document.querySelector('.events-progress progress')?.value===25");
    await screenshot('indexing');
    await evaluate("document.querySelector('.events-cancel').click()");
    await until("window.streamAborted && !document.querySelector('.events-progress')?.offsetHeight");
    check(await evaluate("document.querySelectorAll('.events-entry').length===1"), 'cancellation keeps table');
    await evaluate("window.holdSummary='interrupted'; document.querySelector('.events-range').click()");
    await until("document.querySelector('.events-progress')?.offsetHeight && !window.streamAborted");
    await evaluate("window.finishStream()");
    await until("document.body.innerText.includes('stream ended') && !document.querySelector('.events-progress')?.offsetHeight");
    await evaluate("window.holdSummary=false; document.querySelector('.events-range').click()");
    await until("!document.querySelector('.events-progress')?.offsetHeight && !document.body.innerText.includes('stream ended')");
    await evaluate("document.querySelectorAll('.heat-strip')[1].querySelector('button').click()");
    await until("calls.length===7 && document.querySelector('.events-all')?.offsetHeight");
    check(await evaluate("calls[6].event==='Transfer(address,address,uint256)' && Date.parse(calls[6].to)-Date.parse(calls[6].from)===3599999 && !calls[6].cursor"),'cell selects exact signature and half-open hour');
    await evaluate("document.querySelector('.events-all').click()");
    await until("calls.length===8 && !document.querySelector('.events-all')?.offsetHeight");
    check(await evaluate("calls[7].event==='*' && calls[7].from===calls[4].from"),'clearing cell restores full range');
    await evaluate("document.querySelector('.events-previous').click()");
    await until("document.querySelector('.events-newer')?.offsetHeight && document.querySelectorAll('.events-entry').length===2");
    await evaluate("document.querySelector('.events-newer').click()");
    await until("calls.length===10 && document.querySelectorAll('.events-entry').length===1");
    check(await evaluate("!calls[9].cursor"),'newer page restores first cursor without retaining old rows');
    await edit('.events-interval','1d');
    await until("summaryArgs.interval==='1d' && document.querySelectorAll('.heat-cell').length<=14");
    await evaluate("document.querySelector('.contract-tabs a[href*=live]').click()");
    await until("document.querySelector('.events-live')?.textContent==='Live' && !!document.querySelector('.events-chart svg')");
    check(await evaluate("!document.querySelector('.ui-date-range-from') && calls.length===10 && sockets.at(-1).last.params.length===2"), 'live tab only subscribes');
    await edit('.events-selector','Transfer(address,address,uint256)');
    await until("document.querySelectorAll('.events-parameter').length===3");
    await edit('.events-parameter','0x'+'2'.repeat(40));
    await evaluate("document.querySelector('.events-load button, button.events-load').click()");
    await until("sockets.at(-1).last?.method==='eth_subscribe' && document.querySelector('.events-live').textContent==='Live'");
    await evaluate("var clockNow = Date.now; var arrival = clockNow(); Date.now=()=>arrival; sockets.at(-1).emit(makeLog(3)); sockets.at(-1).emit(makeLog(4)); sockets.at(-1).emit(makeLog(4))");
    await until("document.querySelectorAll('.events-entry').length===2 && document.querySelectorAll('.events-chart .apexcharts-series-markers .apexcharts-marker').length===1");
    check(await evaluate("document.querySelector('.events-preview .events-number').textContent.includes('×10⁶') && document.querySelectorAll('.events-preview .events-address').length === 4"), 'live events use the same compact parameter preview');
    check(await evaluate("var summaries=document.querySelectorAll('.events-summary'); summaries[0].dataset.arrival===summaries[1].dataset.arrival && summaries[0].style.backgroundColor===summaries[1].style.backgroundColor && !!summaries[0].style.backgroundColor"), 'one second shares a dot and row tint, duplicates ignored');
    await evaluate("arrival+=10000; sockets.at(-1).emit(makeLog(5))");
    await until("document.querySelectorAll('.events-chart .apexcharts-series-markers .apexcharts-marker').length===2");
    await delay(500);
    const dot = await evaluate("var marker=document.querySelector('.events-chart .apexcharts-series-markers .apexcharts-marker'); var box=marker.getBoundingClientRect(); ({x:box.x+box.width/2,y:box.y+box.height/2})");
    await send('Input.dispatchMouseEvent', {type:'mouseMoved', ...dot});
    await until("document.querySelector('.events-chart .events-tooltip-row')?.textContent === 'Transfer: 2'");
    check(true, 'tooltip counts matching events in the hovered second');
    await delay(200);
    check(await evaluate("var tipBox=document.querySelector('.events-chart .apexcharts-tooltip').getBoundingClientRect(); Math.max(tipBox.top - box.bottom, box.top - tipBox.bottom, tipBox.left - box.right, box.left - tipBox.right) <= 16"), 'tooltip stays close to the hovered marker');
    await evaluate("arrival+=5000; sockets.at(-1).emit(makeLog(6))");
    await until("document.querySelectorAll('.events-entry').length===4");
    await delay(1100);
    check(await evaluate("document.querySelector('.events-chart .apexcharts-marker:hover') != null && document.querySelectorAll('.events-chart .apexcharts-series-markers .apexcharts-marker').length===2"), 'hover freezes the chart while the table receives events');
    await send('Input.dispatchMouseEvent', {type:'mousePressed', ...dot, button:'left', clickCount:1});
    await send('Input.dispatchMouseEvent', {type:'mouseReleased', ...dot, button:'left', clickCount:1});
    await until("document.querySelector('.events-show-all') && document.querySelectorAll('.events-entry').length===2");
    const visibleBlocks = "Array.from(document.querySelectorAll('.events-summary code:first-of-type'), el=>el.textContent).join(',')";
    check(await evaluate(visibleBlocks) === '104,103', 'dot selects only its arrival group');
    await send('Input.dispatchMouseEvent', {type:'mouseMoved', x:1, y:1});
    await until("document.querySelectorAll('.events-chart .apexcharts-series-markers .apexcharts-marker').length===3");
    check(true, 'leaving the dot catches up with live events');
    await evaluate("arrival+=5000; sockets.at(-1).emit(makeLog(7))");
    await until("document.querySelectorAll('.events-chart .apexcharts-series-markers .apexcharts-marker').length===4");
    check(await evaluate(visibleBlocks) === '104,103', 'new dots leave the selected snapshot unchanged');
    await screenshot('live');
    await evaluate("document.querySelector('.events-show-all').click()");
    await until(visibleBlocks + "==='107,106,105,104,103'");
    check(true, 'show all restores events received during selection');
    await evaluate("sockets.at(-1).emit({...makeLog(7),removed:true})");
    await evaluate("sockets.at(-1).emit({...makeLog(6),removed:true})");
    await evaluate("sockets.at(-1).emit({...makeLog(5),removed:true})");
    await until("document.querySelectorAll('.events-entry').length===2");
    await evaluate("arrival+=61000");
    await until("document.querySelectorAll('.events-chart .apexcharts-series-markers .apexcharts-marker').length===0");
    check(await evaluate("document.querySelectorAll('.events-entry').length===2"), 'old dots expire while rows remain');
    const range = '.events-heading .ui-inline-select';
    const dots = "document.querySelectorAll('.events-chart .apexcharts-series-markers .apexcharts-marker').length";
    await evaluate('window.liveSocket=sockets.at(-1); void 0');
    await edit(range, '300');
    await until(dots + '===1');
    await evaluate('arrival+=300000');
    await until(dots + '===0');
    await edit(range, '600');
    await until(dots + '===1');
    await edit(range, '60');
    await until(dots + '===0');
    check(await evaluate("sockets.at(-1)===liveSocket && document.querySelectorAll('.events-entry').length===2"), 'changing the chart range preserves the subscription and rows');
    await evaluate("Date.now=clockNow");
    await until("document.querySelector('.events-live').textContent==='Live'");
    await evaluate('sockets[sockets.length-1].close()');
    check(await evaluate("document.querySelector('.events-live').textContent==='Reconnecting'"),'disconnect reports reconnecting');
    await until("document.querySelector('.events-live').textContent==='Live'");
    check(await evaluate("sockets.at(-1).last.params[1].topics[1]==='0x'+'2'.repeat(40).padStart(64,'0') && sockets.at(-1).last.params[1].address === address"),'reconnect restores the indexed filters and address');
    await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});
    await until("document.querySelector('.events-chart svg').getBoundingClientRect().width <= innerWidth");
    check(await evaluate('document.documentElement.scrollWidth<=innerWidth'),'mobile has no horizontal page overflow');
    await screenshot('mobile');
    await evaluate("for (let i = 10; i <= 1010; i++) { sockets.at(-1).emit(makeLog(i)); }");
    await until("document.querySelectorAll('.events-entry').length === 1000");
    check(await evaluate("var blocks = document.querySelectorAll('.events-summary code:first-of-type'); blocks[0].textContent === '1110' && blocks[999].textContent === '111' && document.querySelector('.events-note').textContent.includes('1000')"), 'live list retains the newest 1000 events');
    await evaluate("document.querySelector('.contract-tabs a[href*=code]').click()");
    await until("!!document.querySelector('.contract-code-page')");
    await until('sockets.at(-1).last?.method==="eth_unsubscribe" && sockets.at(-1).last.params[0]==="sub"');
    check(await evaluate('sockets.at(-1).last?.method==="eth_unsubscribe" && sockets.at(-1).last.params[0]==="sub"'),'leaving Events closes subscriptions');
    await evaluate("window.rejectLive=true; document.querySelector('.contract-tabs a[href*=live]').click()");
    await until("document.querySelector('.events-live')?.textContent==='Live unavailable'");
    check(await evaluate("document.querySelector('#events-live-description').textContent.includes('Unsupported')"), 'subscription error is separate from the badge label');
    await send('Page.navigate',{url:baseUrl+'/contract/Token/live?chain=eth&noWs=1'});
    await ready();
    await until("!window.rejectLive && document.querySelector('.events-live')?.textContent==='Live unavailable'");
    check(await evaluate("/No WebSocket|Neither node endpoints/i.test(document.querySelector('#events-live-description').textContent) && sockets.length===0"),'no WS configuration leaves history usable with explicit status');
    const icon = await evaluate("var info = document.querySelector('.events-live-info'); var tip = document.querySelector('#events-live-description'); var rect = info.getBoundingClientRect(); ({x:rect.x+7,y:rect.y+7})");
    await send('Input.dispatchMouseEvent', {type:'mouseMoved',x:icon.x,y:icon.y});
    check(await evaluate("getComputedStyle(tip).visibility==='visible' && tip.getBoundingClientRect().right<=innerWidth"), 'hover reveals description within mobile viewport');
    await send('Input.dispatchMouseEvent', {type:'mouseMoved',x:1,y:1});
    await until("getComputedStyle(tip).visibility==='hidden'");
    await evaluate('info.focus()');
    check(await evaluate("getComputedStyle(tip).visibility==='visible'"), 'keyboard focus reveals description');
    await evaluate("mask.Compo.find(window.app,'ContractEventsPage').model.liveNote=''; void 0");
    check(await evaluate("!info.offsetWidth"), 'badge hides the icon without a description');
    check(errors.length===0,JSON.stringify(errors));
};

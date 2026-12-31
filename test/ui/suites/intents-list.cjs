module.exports = async ({ send, evaluate, check, delay, ready, errors, baseUrl, screenshot }) => {
    await send('Runtime.enable'); await send('Network.enable'); await send('Page.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false });
    await send('Network.setCacheDisabled',{cacheDisabled:true});
    await send('Page.addScriptToEvaluateOnNewDocument',{source:`
        const original=window.fetch;
        window.list=[{key:'demo',tx:{from:'0x1111111111111111111111111111111111111111',to:'0x2222222222222222222222222222222222222222',chainId:'0x1'}}];
        window.requests = 0;
        window.fetch=(url,options)=>{
            if (url === '/api/hardhat/simulate-batch') {
                window.simulated = JSON.parse(options.body).batch.calls;
                return Promise.resolve(Response.json(simulated.map(() => ({success:true}))));
            }
            if (url === '/api/intent/demo/remove') {
                window.removed = options.method;
                window.list = [];
                return Promise.resolve(Response.json({key:'demo'}));
            }
            if (url !== '/api/intents/list') return original(url,options);
            window.requests++;
            if (window.listStatus === 500) return Promise.resolve(Response.json(window.list,{status:500}));
            return new Promise(resolve=>{window.finishList=()=>resolve(Response.json(window.list))});
        };
    `});
    await send('Page.navigate',{url:`${baseUrl}/intents`});await ready();
    check(await evaluate("!document.querySelector('.public-notice')"), 'private server has no public notice');
    check(await evaluate("document.body.innerText.includes('Loading intents...')"),'loading');
    await evaluate(`const client = mask.Compo.find(window.app,'IntentsPage').client;
        const controller = new AbortController();
        window.cancelled = new client.constructor().list({signal:controller.signal}).catch(e=>e.name);
        controller.abort();
        window.finishList();`);
    await delay(200);
    check(await evaluate("cancelled.then(x=>x==='AbortError' && requests===1)"), 'cancelled consumer shares the pending request');
    check(await evaluate("document.querySelector('.intents-page tbody').innerText.includes('demo')"),'list rendered');
    check(await evaluate(`(() => {
        const row = document.querySelector('.intents-page tbody tr');
        const links = [...row.querySelectorAll('.ui-address-link')];
        return !row.cells[0].innerText.trim() && row.querySelector('input').getAttribute('aria-label') === 'Select intent demo'
            && row.querySelector('.ui-chain-icon').dataset.chain === 'eth' && row.querySelector('.intent-network').textContent.trim() === 'Ethereum'
            && links.length === 2 && links.every((link, i) => {
                const address = i ? list[0].tx.to : list[0].tx.from;
                return link.querySelector('.mono').textContent.length < address.length
                    && link.querySelector('a').href === 'https://etherscan.io/address/' + address
                    && !!link.querySelector('.ui-address-link-copy');
            });
    })()`), 'accessible selection, network icon and compact address actions');
    await evaluate("document.querySelector('.intents-page input[type=checkbox]').click()");
    check(await evaluate("mask.Compo.find(window.app,'IntentsPage').model.intents[0].checked"),'intent selection is bound');
    check(await evaluate("document.querySelector('.nav-link.active').textContent==='Intents'"),'navigation active');
    await send('Emulation.setDeviceMetricsOverride',{width:320,height:844,deviceScaleFactor:1,mobile:false});
    await screenshot('mobile');
    check(await evaluate("document.documentElement.scrollWidth<=innerWidth"),'mobile overflow');
    await evaluate("document.querySelector('.intents-page .intent-open').click()");
    for(let i=0;i<60;i++){if(await evaluate("!!document.querySelector('.intent-layout')")){break;}await delay(100);}
    check(await evaluate("location.pathname==='/intent/demo' && !!document.querySelector('.intent-layout')"),'select intent');
    check(await evaluate("requests===1"), 'review reuses the loaded server list');
    check(await evaluate("document.querySelector('.review-page-title .ui-badge').textContent==='server'"), 'server badge');
    await evaluate("document.querySelector('.intent-delete button').click()");
    check(await evaluate("document.querySelector('dialog:modal')?.textContent.includes('Delete intent?') && !window.removed"), 'ask before removal');
    await evaluate("document.querySelector('dialog:modal .ui-button-secondary').click()");
    check(await evaluate("!document.querySelector('dialog:modal') && !window.removed"), 'cancel preserves intent');
    await evaluate("document.querySelector('.intent-delete button').click(); document.querySelector('dialog:modal .ui-button-danger').click()");
    await delay(200);
    check(await evaluate("window.removed==='POST' && location.pathname==='/intents'"), 'confirmed server deletion returns to list');
    await evaluate("window.finishList()");
    await delay(100);
    await evaluate("window.list=[]; document.querySelector('.intents-page button').click(); window.finishList()");await delay(200);
    check(await evaluate("document.body.innerText.includes('No pending transaction intents.')"),'empty list');
    await evaluate("window.listStatus=500;window.list={message:'Unable to list intents'};document.querySelector('.intents-page button').click();window.finishList()");await delay(100);
    check(await evaluate("document.querySelector('.intents-page [role=alert]').textContent==='Unable to list intents'"),'error state');
    await evaluate("window.listStatus=200;window.list=[];document.querySelector('.intents-page button').click();window.finishList()");await delay(100);
    check(await evaluate("document.body.innerText.includes('No pending transaction intents.')"),'refresh recovery');
    await evaluate(`
        window.serverIntent = {key:'demo',type:'tx',tx:{from:'0x'+'1'.repeat(40),to:'0x'+'2'.repeat(40),chainId:1}};
        window.list = [serverIntent];
        window.localClient = mask.Compo.find(window.app,'IntentsPage').client.local;
        window.call = {to:'0x'+'3'.repeat(40),chainId:1,data:'0xd0e30db0',value:'10',abi:'function deposit() payable'};
        localStorage.setItem('0xweb/intents', JSON.stringify({pending:[{...serverIntent,key:'draft',abis:['function transfer(address dst,uint256 wad)'],tx:{...serverIntent.tx,to:call.to,data:'0xa9059cbb'+'4'.repeat(40).padStart(64,'0')+'7'.padStart(64,'0')}}],results:[]}));
        document.querySelector('.intents-page button').click();
        window.finishList();
    `);
    await delay(200);
    check(await evaluate("document.querySelectorAll('.intents-page tbody tr').length === 2"), 'local and server intents merged');
    await send('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false});
    await screenshot('list');
    check(await evaluate("[...document.querySelectorAll('.intent-source')].map(x => x.textContent).sort().join() === 'local,server'"), 'intent sources');
    await evaluate("document.querySelectorAll('.intents-page input[type=checkbox]').forEach(x=>x.click()); document.querySelector('.intent-tools .ui-button-primary').click()");
    check(await evaluate("document.body.innerText.includes('separately')"), 'prevent mixed batches');
    await evaluate("window.listStatus=500;window.list={message:'Offline'};document.querySelector('.intents-page button').click();window.finishList()");
    await delay(150);
    check(await evaluate("document.querySelectorAll('.intents-page tbody tr').length === 1 && document.body.innerText.includes('Offline')"), 'browser intents available when server fails');
    await evaluate("document.querySelector('.intents-page a.mono').click()");
    for (let i = 0; i < 60 && !await evaluate("!!document.querySelector('.intent-layout')"); i++) {
        await delay(100);
    }
    check(await evaluate("location.pathname === '/intent/draft' && document.body.innerText.includes(call.to) && [...document.querySelectorAll('.review-page-title .ui-badge')].some(x=>x.offsetWidth && x.textContent==='local')"), 'local route loads browser copy');
    await evaluate(`window.localPage = mask.Compo.findAll(window.app,'IntentPage').find(x=>x.model.source==='local');
        localPage.model.senderAccount = {address:call.to,type:'eoa',name:'Custom'};
        localPage.selectSender();
        localPage.saving.then(()=>localPage.loadIntent())`);
    check(await evaluate("localClient.getIntents()[0].draft.sender.address === call.to && localPage.model.sender === call.to"), 'browser sender persists on reload');
    await evaluate("document.querySelector('.review-edit-args').click()");
    check(await evaluate("document.querySelectorAll('.review-input').length===2 && document.querySelectorAll('.review-input')[1].value==='7'"), 'prefill arguments');
    await evaluate(`window.changeArg = (i,value) => {
        const input = document.querySelectorAll('.review-input')[i];
        input.value = value;
        input.dispatchEvent(new Event('input',{bubbles:true}));
    };
    changeArg(0,'invalid');
    document.querySelector('.review-save').click()`);
    check(await evaluate("!!document.querySelector('.review-args .ui-field-error') && localClient.getIntents()[0].tx.data.endsWith('7')"), 'invalid edit stays unsaved');
    await evaluate(`changeArg(0,call.to);
        changeArg(1,'9007199254.740993');
        const units = document.querySelector('.review-args .uint-picker-trigger');
        units.value = '6';
        units.dispatchEvent(new Event('change', {bubbles:true}));
        document.querySelector('.review-save').click()`);
    await delay(150);
    check(await evaluate("localClient.getIntents()[0].tx.data.endsWith('20000000000001') && document.body.innerText.includes('9007199254740993') && localPage.model.sender===call.to"), 'edited calldata stored locally and review refreshed');
    await evaluate("document.querySelector('.review-edit-args').click();changeArg(1,'42');document.querySelector('.review-cancel').click()");
    check(await evaluate("!document.querySelector('.review-input').offsetWidth && localClient.getIntents()[0].tx.data.endsWith('20000000000001')"), 'cancel discards edits');
    check(await evaluate("document.querySelector('.review-args').scrollWidth <= document.querySelector('.review-args').clientWidth"), 'argument controls fit on mobile');
    await evaluate('localPage.resetSender()');
    check(await evaluate("!localClient.getIntents()[0].draft && localPage.model.sender === serverIntent.tx.from"), 'reset clears local override');
    await evaluate(`(async () => {
        window.localGroup = await localClient.appendCall('draft',call);
        window.childKeys = localGroup.intents.map(x=>x.key);
        await localClient.updateGroup('draft',childKeys.slice().reverse());
    })()`);
    check(await evaluate("localClient.getIntents()[0].intents[0].key === childKeys[1]"),'browser reorder');
    await evaluate("localClient.updateGroup('draft',[childKeys[0]])");
    check(await evaluate("localClient.getIntents().some(x=>x.key===childKeys[1] && x.parentIntent===null)"), 'detached child stays local');
    await evaluate(`localClient.submitIntent('draft',{submission:{action:'safe-propose',status:'proposed',account:{type:'safe',address:serverIntent.tx.from},safeTxHash:'0x'+'a'.repeat(64)}})`);
    check(await evaluate("localClient.getIntents()[0].submission.status === 'proposed'"), 'local proposal saved');
    await evaluate("window.hash='0x'+'b'.repeat(64); localPage.client.submitIntent({key:childKeys[1],source:'local'},{transactionHash:hash})");
    await evaluate("localPage.client.submitIntent({key:childKeys[1],source:'local'},{transactionHash:hash,receipt:{transactionHash:hash,status:1,gasUsed:123n}})");
    check(await evaluate("JSON.parse(localStorage['0xweb/intents']).results[0].receipt.gasUsed === '123' && localClient.getIntents().length === 1"),'local hash and receipt update the same record');
    await evaluate(`(async () => {
        const sender = serverIntent.tx.from;
        localPage.service.connected = {account: sender, provider: {request: async ({method}) => method === 'eth_accounts' ? [sender] : '0x1'}};
        window.first = localPage.client.create(call,sender);
        window.second = localPage.client.create({...call,to:serverIntent.tx.to},sender);
        const group = await localPage.client.groupIntents([first,second]);
        localPage.model.key = group.key;
        await localPage.loadIntent();
        await localPage.checkWallet();
    })()`);
    check(await evaluate("localPage.model.direct && localPage.model.review.tx.to===call.to && document.body.innerText.includes('Submit transaction 1 of 2')"),'EOA group starts with first transaction');
    await evaluate(`window.broadcast = async digit => {
        localPage.submittedIntent = localPage.model.request;
        localPage.model.transactionHash = '0x'+digit.repeat(64);
        localPage.model.receipt = null;
        await localPage.saveSubmission();
        if (localPage.model.syncError) throw Error(localPage.model.syncError);
    };
    broadcast('c')`);
    check(await evaluate("localPage.model.intent.key===second.key && localPage.model.calls[0].transactionHash==='0x'+'c'.repeat(64) && document.body.innerText.includes('Submitted')"), 'mark first child on hash');
    await evaluate("localPage.completeSubmission({transactionHash:localPage.model.transactionHash,status:1,from:serverIntent.tx.from})");
    check(await evaluate("localPage.client.getIntent(localPage.model.key).then(x=>JSON.stringify(x,null,2)===localPage.model.raw)"), 'next child matches fresh review snapshot');
    await evaluate("localPage.loadIntent().then(()=>localPage.checkWallet())");
    check(await evaluate("localPage.model.review.tx.to===serverIntent.tx.to && document.body.innerText.includes('Submit transaction 2 of 2') && [...document.querySelectorAll('.intent-action button')].some(x=>x.offsetWidth && !x.disabled && x.textContent.includes('2 of 2'))"),'resume at second child');
    await evaluate("localPage.analyze(null,false)");
    check(await evaluate("simulated.length===1 && simulated[0].to===serverIntent.tx.to && localPage.model.simulation.results[0].call.number===2"),'simulate only pending calls');
    await evaluate("broadcast('d')");
    await evaluate("localPage.completeSubmission({transactionHash:localPage.model.transactionHash,status:1,from:serverIntent.tx.from})");
    check(await evaluate("localPage.model.done && document.body.innerText.includes('All transactions submitted') && !localClient.getIntents().some(x=>x.key===localPage.model.key)"), 'group completed');
    check(await evaluate("JSON.parse(localStorage['0xweb/intents']).results.find(x=>x.key===second.key).receipt.transactionHash==='0x'+'d'.repeat(64)"), 'last receipt upserts after removal');
    await evaluate("localPage.client.removeIntent({key:'draft',source:'local'})");
    check(await evaluate("!localClient.getIntents().length && JSON.parse(localStorage['0xweb/intents']).results.length > 0"), 'local deletion preserves results');
    check(errors.length===0,JSON.stringify(errors));
};

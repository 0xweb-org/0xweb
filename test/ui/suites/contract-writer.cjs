module.exports = async ({ send, evaluate, check, delay, ready, errors, baseUrl, screenshot }) => {
    await send('Page.addScriptToEvaluateOnNewDocument', { source: `
        const originalFetch = window.fetch;
        window.apiCalls = [];
        window.contractAbi = [
            {type:'function',name:'transfer',stateMutability:'nonpayable',inputs:[{name:'to',type:'address'},{name:'amount',type:'uint256'}],outputs:[{type:'bool'}]},
            {type:'function',name:'deposit',stateMutability:'payable',inputs:[],outputs:[]},
            {type:'function',name:'configure',stateMutability:'nonpayable',inputs:[{name:'position',type:'tuple',components:[{name:'enabled',type:'bool'},{name:'amount',type:'uint256'}]}],outputs:[]}
        ];
        window.fetch = (input, options) => {
            const url = new URL(input, location.href);
            const body = options?.body ? JSON.parse(options.body) : null;
            apiCalls.push({path:url.pathname,body});
            let result;
            if (url.pathname === '/api/config') { result = {web3:{eth:{chainId:1}},blockchainExplorer:{eth:{url:'https://etherscan.io'}}}; }
            else if (url.pathname.startsWith('/api/c/info/')) { result = {files:[]}; }
            else if (url.pathname === '/api/c/list') { result = [{name:'Token',address:'0x'+'1'.repeat(40),platform:'eth'}]; }
            else if (url.pathname.startsWith('/api/c/abi/')) { result = contractAbi; }
            else if (url.pathname === '/api/intents/list') {
                const tx = { from:'0x'+'4'.repeat(40), to:'0x'+'1'.repeat(40), chainId:1, data:'0xd0e30db0' };
                const item = { type:'tx', key:'single', tx, abis:['function deposit() payable'] };
                result = [item, { type:'group', key:'batch', intents:[item,item] },
                    { ...item, key:'child', parentIntent:'batch' }, { ...item, key:'submitted', submission:{} },
                    { ...item, key:'other', tx:{ ...tx, chainId:2 } }];
            }
            else if (url.pathname === '/api/intent/single/append') { result = { key:'single', type:'group' }; }
            else if (url.pathname === '/api/gas/estimate') { result = {gas:'45000'}; }
            else if (url.pathname === '/api/gas/price') { result = {price:'1000000000'}; }
            else if (url.pathname === '/api/hardhat/trace') { result = {call:{type:'CALL',from:body.from,to:body.to,input:body.data,output:'0x',value:body.value,gasUsed:'45000',calls:[]},formatted:'CALL transfer'}; }
            else if (url.pathname === '/api/hardhat/simulate') { result = {success:true}; }
            else if (url.pathname === '/api/abi/get') { result = {'0x1111111111111111111111111111111111111111':contractAbi}; }
            else { return originalFetch(input,options); }
            return Promise.resolve(new Response(JSON.stringify(result),{status:200}));
        };
    ` });
    const until = async expression => {
        for (let i = 0; i < 120; i++) {
            if (await evaluate(expression)) { return; }
            await delay(100);
        }
        throw new Error('Timed out: ' + expression + '; ' + await evaluate('document.body.innerText'));
    };
    const edit = async (selector, value) => evaluate(`var el = document.querySelector(${JSON.stringify(selector)}); el.value=${JSON.stringify(value)}; el.dispatchEvent(new Event('input',{bubbles:true})); el.dispatchEvent(new Event('change',{bubbles:true}));`);
    await send('Page.navigate', {url:baseUrl+'/contract/Token'});
    await ready();
    await until("!!document.querySelector('.contract-writer')");
    check(await evaluate("document.querySelector('.contract-function').classList.contains('active') && mask.Compo.find(window.app,'Writer').abi.name === 'configure'"), 'write-only contracts initially select the first sorted function');
    await evaluate("[...document.querySelectorAll('.contract-function')].find(x => x.title.includes('function transfer(')).click()");
    await evaluate("window.w = mask.Compo.find(window.app,'Writer'); void 0");
    check(await evaluate("!!mask.Compo.find(w,'TxSimulation') && !!mask.Compo.find(w,'TxTraces') && document.querySelector('.tx-traces-run').disabled && [...document.querySelectorAll('.contract-writer button')].find(x=>x.textContent.trim()==='Run simulation').disabled"), 'empty transaction keeps simulation and trace panels visible with disabled buttons: ' + await evaluate("JSON.stringify({sim:!!mask.Compo.find(w,'TxSimulation'),trace:!!mask.Compo.find(w,'TxTraces'),tx:w.model.tx,buttons:[...document.querySelectorAll('.contract-writer button')].map(x=>[x.textContent.trim(),x.disabled])})"));
    await evaluate("mask.Compo.find(w,'TxSimulation').simulate(); mask.Compo.find(w,'TxTraces').trace(); void 0");
    check(await evaluate("!apiCalls.some(x=>x.path.startsWith('/api/hardhat/'))"), 'null transaction actions do not request the API');
    check(await evaluate("w.abi.name === 'transfer' && document.querySelectorAll('.writer-argument').length === 2"), 'writer receives ABI and renders its fields');
    await evaluate("document.querySelector('.writer-form').requestSubmit()");
    await until("!!w.model.error");
    check(await evaluate("!w.model.tx && w.model.inputs.every(input => input.error)"), 'missing arguments prevent review');
    await edit('.writer-argument', '0x'+'2'.repeat(40));
    check(await evaluate("Array.from(document.querySelectorAll('.writer-form .uint-picker-trigger option:not([hidden])'), x => x.value).join(',') === '6,8,9,12,15,18'"), 'only the uint argument offers the six exponents');
    await edit('.writer-form .uint-picker input', '1.45');
    await edit('.writer-form .uint-picker-trigger', '18');
    check(await evaluate("w.model.inputs[1].value === '1450000000000000000' && document.querySelector('.uint-picker-trigger').value === ''"), 'decimal scaling updates the bound argument and resets the picker');
    await edit('.writer-form .uint-picker input', '0.0000001');
    await edit('.writer-form .uint-picker-trigger', '6');
    check(await evaluate("w.model.inputs[1].value === '0.0000001' && document.querySelector('.writer-form').innerText.includes('at least 7')"), 'excess precision is preserved and explained');
    await edit('.writer-form .uint-picker input', '9007199254.740993');
    await edit('.writer-form .uint-picker-trigger', '6');
    check(await evaluate("w.model.inputs[1].value === '9007199254740993' && !document.querySelector('.writer-form').innerText.includes('at least 7')"), 'large mantissa remains exact');
    await evaluate("document.querySelector('.writer-form').requestSubmit()");
    await until('!w.model.reviewing');
    check(await evaluate("!w.model.tx && w.model.error.includes('Connect')"), 'disconnected wallet cannot prepare submission');
    await evaluate("document.querySelector('.writer-add').scrollIntoView({block:'center'}); document.querySelector('.writer-add').click()");
    check(await evaluate("(() => { const trigger = document.querySelector('.writer-add').getBoundingClientRect(); const menu = document.querySelector('.writer-batches').getBoundingClientRect(); return menu.bottom <= trigger.top || menu.top >= trigger.bottom; })()"), 'dropdown does not overlap its button');
    await until("document.querySelectorAll('.writer-batches button:not(.writer-create)').length === 2");
    check(await evaluate("document.querySelector('.writer-batches:popover-open').innerText.includes('0x1111…1111.deposit') && document.querySelectorAll('.writer-batches strong')[1].textContent === 'batch'"), 'only available roots with function previews');
    await screenshot('batch');
    await evaluate("document.querySelector('.writer-batches button:not(.writer-create)').click()");
    await until("!!w.model.batchUrl");
    check(await evaluate("w.model.batchUrl === '/intent/single' && !w.model.wallet"), 'prepare batch without connecting a wallet');
    check(await evaluate("apiCalls.find(x=>x.path.endsWith('/append')).body.call.data.endsWith(BigInt('9007199254740993').toString(16))"), 'batch preserves exact amount');
    await evaluate("document.querySelector('.writer-add').click()");
    await until("!w.model.listing");
    check(await evaluate("apiCalls.filter(x=>x.path==='/api/intents/list').length===2"), 'server append invalidates cached list');
    await evaluate("document.querySelector('.writer-create').click()");
    await until("!!w.model.batchUrl && w.model.batchUrl === '/intent/' + JSON.parse(localStorage['0xweb/intents']).pending[0].key");
    check(await evaluate("JSON.parse(localStorage['0xweb/intents']).pending[0].tx.data === apiCalls.find(x=>x.path.endsWith('/append')).body.call.data"), 'save standalone browser intent');
    await evaluate("document.querySelector('.writer-add').click()");
    await until("!w.model.listing");
    await evaluate("document.querySelector('.writer-batches button:not(.writer-create)').click()");
    await until("!w.model.appending");
    check(await evaluate("apiCalls.filter(x=>x.path==='/api/intents/list').length===2"), 'local writes reuse cached server list');
    check(await evaluate("JSON.parse(localStorage['0xweb/intents']).pending[0].intents.length === 2 && apiCalls.filter(x=>x.path.endsWith('/append')).length === 1"), 'append locally without posting to server');
    await evaluate(`
        window.walletChain = '0x2'; window.walletAccount = '0x'+'3'.repeat(40);
        window.provider = {request:async ({method}) => method === 'eth_accounts' ? [walletAccount] : walletChain};
        w.service.connected = {account:walletAccount,provider,info:{uuid:'test'}};
        w.service.wallet.getProvider = async () => ({provider});
        w.service.emit('connected',w.service.connected); void 0;
    `);
    await until("w.model.wallet !== ''");
    check(await evaluate('!w.model.chainMatches'), 'wrong wallet network is reported');
    await evaluate("walletChain='0x1'; w.service.emit('connected',w.service.connected); void 0");
    await until('w.model.chainMatches');
    check(await evaluate("document.querySelectorAll('.writer-check-icon.is-success').length === 2"), 'wallet checks update their success icons');
    await evaluate("document.querySelector('.writer-form').requestSubmit()");
    await until('w.model.tx != null && !w.model.reviewing');
    check(await evaluate("w.model.tx.data.startsWith('0xa9059cbb') && w.model.tx.data.endsWith(BigInt('9007199254740993').toString(16).padStart(64,'0'))"), 'calldata preserves selector and large integer');
    check(await evaluate("!document.querySelector('.tx-traces-run').disabled && ![...document.querySelectorAll('.contract-writer button')].find(x=>x.textContent.trim()==='Run simulation').disabled"), 'prepared transaction enables simulation and trace buttons');
    check(await evaluate("w.model.gas === 45000 && apiCalls.find(x=>x.path==='/api/gas/estimate').body.value === '0'"), 'gas estimation receives reviewed value');
    check(await evaluate("!!mask.Compo.find(w,'TxSimulation') && !!mask.Compo.find(w,'TxTraces')"), 'review reuses simulation and traces');
    await evaluate("mask.Compo.find(w,'TxSimulation').simulate()");
    await until("apiCalls.some(x=>x.path==='/api/hardhat/simulate')");
    check(await evaluate("apiCalls.find(x=>x.path==='/api/hardhat/simulate').body.data === w.model.tx.data"), 'simulation receives exact reviewed calldata');
    await evaluate("mask.Compo.find(w,'TxTraces').trace()");
    check(await evaluate("apiCalls.find(x=>x.path==='/api/hardhat/trace').body.data === w.model.tx.data && mask.Compo.find(w,'TxTraces').model.completed"), 'traces load for the reviewed transaction');
    await evaluate("window.estimate = w.gasClient.estimate; w.gasClient.estimate = async () => {throw new Error('execution reverted');}; w.checkGas()");
    check(await evaluate("w.model.gasError === 'execution reverted' && document.querySelector('.writer-submit button').disabled"), 'failed estimation blocks submission and shows error');
    await evaluate('w.gasClient.estimate = estimate; w.checkGas()');
    await edit('.writer-argument', 'invalid');
    check(await evaluate("!!mask.Compo.find(w,'TxSimulation') && document.querySelector('.tx-traces-run').disabled"), 'invalidating the transaction keeps panels visible and disables actions');
    check(await evaluate('w.model.tx === null && !!w.model.inputs[0].error'), 'editing invalidates review and old simulation');
    await edit('.writer-argument', '0x'+'2'.repeat(40));
    await evaluate("w.review()");
    await until('w.model.tx != null && !w.model.reviewing');
    await evaluate(`
        window.sent = 0;
        w.prepareWriter = async () => { walletChain='0x2'; return {send(){sent++;}}; };
        w.submit(); void 0;
    `);
    await until('!w.model.submitting');
    check(await evaluate("sent === 0 && w.model.submissionError.includes('Connect')"), 'network change during preparation prevents send');
    await evaluate(`
        walletChain='0x1';
        w.prepareWriter = async () => ({send(){sent++;},onSent:Promise.reject(new Error('User rejected')),onCompleted:Promise.reject(new Error('User rejected'))});
        w.submit(); void 0;
    `);
    await until('!w.model.submitting');
    check(await evaluate("!w.model.hash && w.model.submissionError === 'User rejected'"), 'wallet rejection leaves transaction retryable');
    await evaluate(`
        w.prepareWriter = async () => ({
            send(){sent++;},
            onSent:Promise.resolve('0x'+'a'.repeat(64)),
            onCompleted:new Promise(resolve=>window.finishTransaction=resolve)
        });
        w.submit(); void 0;
    `);
    await until("w.model.hash !== ''");
    check(await evaluate("document.querySelector('dialog[open]').getAttribute('aria-label') === 'Transaction progress'"), 'submission opens the progress dialog');
    const sent = await evaluate('sent');
    await evaluate('w.submit()');
    check(await evaluate('sent') === sent, 'pending transaction cannot be submitted twice');
    await evaluate("finishTransaction({transactionHash:'0x'+'a'.repeat(64),status:1,blockNumber:1,gasUsed:45000,logs:[],from:walletAccount,to:w.address}); void 0");
    await until('!w.model.submitting');
    check(await evaluate("w.model.status === 'Transaction confirmed.' && !!document.querySelector('.tx-receipt')"), 'confirmation renders reusable receipt');
    await evaluate("[...document.querySelectorAll('dialog')].filter(x=>x.open).forEach(x=>x.close()); [...document.querySelectorAll('.contract-function')].find(x=>x.title.includes('deposit(')).click(); window.w=mask.Compo.find(window.app,'Writer'); void 0");
    await until('w.abi.name === "deposit"');
    await edit('.writer-value', '-1');
    await evaluate('w.review()');
    check(await evaluate("!w.model.tx && w.model.error.includes('non-negative')"), 'negative payable value cannot be reviewed');
    await edit('.writer-value', '1000000000000000000');
    await evaluate('w.review()');
    await until('w.model.tx != null && !w.model.reviewing');
    check(await evaluate("w.model.tx.value === '1000000000000000000' && apiCalls.filter(x=>x.path==='/api/gas/estimate').at(-1).body.value === w.model.tx.value"), 'payable amount is preserved for estimates and submission');
    await evaluate(`
        w.prepareWriter = async () => ({send(){},onSent:Promise.resolve('0x'+'b'.repeat(64)),onCompleted:Promise.resolve({transactionHash:'0x'+'b'.repeat(64),status:0,blockNumber:1,gasUsed:45000,logs:[]})});
        w.submit(); void 0;
    `);
    await until('!w.model.submitting');
    check(await evaluate("w.model.status === 'Transaction reverted.' && !!w.model.submissionError && !!w.model.hash"), 'mined revert retains hash and reports execution failure');
    await evaluate("[...document.querySelectorAll('dialog')].filter(x=>x.open).forEach(x=>x.close()); [...document.querySelectorAll('.contract-function')].find(x=>x.title.includes('configure(')).click(); window.w=mask.Compo.find(window.app,'Writer'); void 0");
    await edit('.writer-argument', '[true,"9007199254740993"]');
    await evaluate('w.review()');
    await until('w.model.tx != null && !w.model.reviewing');
    check(await evaluate("w.model.tx.data.endsWith(BigInt('9007199254740993').toString(16).padStart(64,'0'))"), 'tuple arguments encode without losing precision');
    await send('Emulation.setDeviceMetricsOverride', {width:1440,height:1000,deviceScaleFactor:1,mobile:false});
    await delay(200);
    check(await evaluate("(() => {const form=document.querySelector('.writer-form').getBoundingClientRect();const checks=document.querySelector('.writer-checks').getBoundingClientRect();return Math.abs(form.top-checks.top)<2 && checks.left>=form.right && checks.width>=300 && checks.width<350;})()"), 'desktop form and compact checks panel share a row');
    await screenshot('writer');
    await send('Emulation.setDeviceMetricsOverride', {width:390,height:844,deviceScaleFactor:1,mobile:false});
    await delay(200);
    check(await evaluate("document.querySelector('.writer-checks').getBoundingClientRect().top >= document.querySelector('.writer-form').getBoundingClientRect().bottom && document.documentElement.scrollWidth <= innerWidth"), 'narrow layouts stack form and checks without overflow');
    await screenshot('writer-mobile');
    check(errors.length === 0, JSON.stringify(errors));
};

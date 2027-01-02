module.exports = async ({ send, evaluate, check, delay, ready, errors, baseUrl, screenshot }) => {
    const groups = require('../../../data/actions.json');
    const apps = require('../../../data/apps.json').map(app => ({
        ...app, actions: app.actions.map(key => {
            const [group, id] = key.split('.');
            return groups.find(g => g.id === group).actions.find(a => a.id === id);
        })
    }));
    const abi = require('../../../dequanto/src/prebuilt/openzeppelin/TimelockController.json');
    await send('Page.addScriptToEvaluateOnNewDocument', { source: `
        const previous = window.fetch;
        window.ranges = [];
        localStorage.removeItem('0xweb/config');
        const vault = '0x' + '1'.repeat(40);
        const word = n => '0x' + n.toString(16).padStart(64, '0');
        localStorage.setItem('0xweb/accounts', JSON.stringify([{address:vault, name:'Treasury', type:'eoa'}]));
        const readyId = '0xbb4959131bdb4cbb0131a1a86f2442db95aec16ad5d829112cc3aae964de2265';
        const scheduled = (id, index, logIndex, predecessor = 0) => ({
            blockNumber: 100, blockTimestamp: 1699999000, logIndex, transactionHash: word(50),
            event: 'CallScheduled',
            params: { id: id === 1 ? readyId : word(id), index, predecessor: word(predecessor), delay: 3600, target: vault, value: '0', data: id === 4 ? '0xa9059cbb' + word(42).slice(2) + word(100).slice(2) : '0xabcd' }
        });
        window.fetch = async (input, options) => {
            const url = new URL(input, location.href);
            const path = url.pathname;
            if (path === '/api/abi/get') {
                window.abiQuery = url.searchParams.get('contracts');
                return Response.json({[vault]: [{type:'function', name:'transfer', inputs:[{name:'to',type:'address'},{name:'amount',type:'uint256'}]}]});
            }
            if (path === '/api/apps') {
                const catalog = ${JSON.stringify(apps)};
                if (location.search.includes('noDefault')) {
                    delete catalog[0].defaultAbi;
                }
                if (location.search.includes('multiple')) {
                    catalog.unshift({...catalog[0], id:'other', name:'Other', description:'Another matching app'});
                }
                return Response.json(catalog);
            }
            if (path === '/api/config') return Response.json({public:location.search.includes('public'), web3:{eth:{chainId:1,endpoints:[{url:'https://rpc.test.invalid'}]}}});
            if (path === '/api/c/list') return Response.json([{name:'Lock',address:vault,platform:'eth'}]);
            if (path.startsWith('/api/c/info/')) return Response.json({files:[]});
            if (path === '/api/abi/standard/TimelockController') {
                window.defaultAbi = true;
                return Response.json({abi:${JSON.stringify(abi)}});
            }
            if (path === '/api/c/abi/Lock' && location.search.includes('accessOnly')) {
                return Response.json(${JSON.stringify(require('../../../dequanto/src/prebuilt/openzeppelin/AccessControl.json'))});
            }
            if (path === '/api/c/abi/Lock' && location.search.includes('unverified')) return Response.json([]);
            if (path === '/api/c/abi/Lock') return Response.json(location.search.includes('unsupported') ? [{type:'function',name:'test',inputs:[]}] : ${JSON.stringify(abi)});
            if (path.startsWith('/api/c/creation/')) {
                window.creation = path + url.search;
                return Response.json({block:100, timestamp:1700000000 - 32 * 86400, tx:word(1)});
            }
            if (path.startsWith('/api/c/events-parsed/')) {
                window.query = JSON.parse(options.body);
                ranges.push(Object.fromEntries(url.searchParams));
                const role = (event, logIndex, account) => ({
                    event, blockNumber: 110, logIndex, params: {role:word(0),account}
                });
                const removed = '0x' + '2'.repeat(40);
                const records = [
                    {type:'progress', logs:[scheduled(1,0,0),scheduled(1,0,2),role("RoleGranted",9,removed),role("RoleGranted",12,vault)], blocks:{loaded:1,total:157}},
                    {type:'progress', logs:[scheduled(1,1,3),scheduled(2,0,4,9),scheduled(3,0,5),scheduled(4,0,6),scheduled(5,0,7),role("RoleRevoked",10,removed),role("RoleRevoked",11,vault)], blocks:{loaded:157,total:157}},
                    {type:'progress', logs:[
                        {event:'CallExecuted', blockNumber:120, blockTimestamp:1699999500, logIndex:1, transactionHash:word(51), params:{id:word(4), index:0}},
                        {event:'Cancelled', blockNumber:121, blockTimestamp:1699999600, logIndex:2, transactionHash:word(52), params:{id:word(5)}}
                    ], blocks:{loaded:157,total:157}},
                    {type:'completed',totalEvents:13}
                ];
                if (location.search.includes('accessOnly')) {
                    for (const record of records.slice(0, -1)) {
                        record.logs = record.logs.filter(log => log.event.startsWith('Role'));
                    }
                    records[2].logs.push({
                        event:'RoleAdminChanged', blockNumber:120, logIndex:1, transactionHash:word(60),
                        params:{role:word(1), previousAdminRole:word(0), newAdminRole:word(2)}
                    });
                    records[3].totalEvents = 5;
                }
                if (location.search.includes('truncated')) {
                    records.pop();
                }
                if (location.search.includes('paused')) {
                    const encoder = new TextEncoder();
                    return new Response(new ReadableStream({
                        start(controller) {
                            const send = item => controller.enqueue(encoder.encode(JSON.stringify(item) + String.fromCharCode(10)));
                            send(records[0]);
                            window.finishStream = () => {
                                records.slice(1).forEach(send);
                                controller.close();
                            };
                        }
                    }), { headers:{'Content-Type':'application/x-ndjson'} });
                }
                return new Response(records.map(x => JSON.stringify(x)).join(String.fromCharCode(10)), {
                    headers:{'Content-Type':'application/x-ndjson'}
                });
            }
            if (options?.body?.includes?.('"jsonrpc"')) {
                const request = JSON.parse(options.body);
                const respond = ({id, method, params}) => {
                    let result = '0x1';
                    if (method === 'eth_getBlockByNumber') {
                        window.snapshotBlock = params[0];
                        result = {number:'0x100', timestamp:'0x6553f100', transactions:[]};
                    }
                    if (method === 'eth_call') {
                        const data = params[0].data;
                        result = word(data.length === 10 ? 3600 : data.endsWith(readyId.slice(2)) ? 1699999999 : ({2:1699999999,3:1700000500,4:1,5:0,9:0})[Number('0x'+data.slice(-4))]);
                    }
                    return {jsonrpc:'2.0', id, result};
                };
                return Response.json(Array.isArray(request) ? request.map(respond) : respond(request));
            }
            return previous(input, options);
        };
    ` });
    async function until(expression) {
        for (let i = 0; i < 80; i++) {
            if (await evaluate(expression)) {
                return;
            }
            await delay(100);
        }
        throw new Error(expression + ' timed out. ' + await evaluate('document.body.innerText') + JSON.stringify(errors));
    }
    await send('Page.navigate', {url:baseUrl+'/c/Lock/apps?paused'});
    await ready();
    await until("document.querySelector('.app-progress')?.innerText.includes('4 received')");
    check(await evaluate("!!document.querySelector('.ui-progress') && !document.querySelector('.app-operations, .app-role') && !window.snapshotBlock"), 'wait for completion before processing or enriching');
    await evaluate("document.querySelectorAll('.contract-app-list button')[1].click()");
    await until("document.querySelector('.access-control-app .app-progress')?.innerText.includes('4 received')");
    check(await evaluate("ranges.length === 1 && !document.querySelector('.app-role')"), 'switching apps shares pending history');
    await evaluate("window.finishStream()");
    await until("document.querySelectorAll('.role-change').length === 4");
    check(await evaluate("document.querySelector('.app-role').innerText.includes('Treasury') && ranges.length === 1"), 'address book labels and shared stream');
    await evaluate("document.querySelector('.app-actions button').click()");
    await until("!!document.querySelector('.action-form')");
    await evaluate("document.querySelector('.contract-app-list button').click()");
    await until("document.querySelectorAll('.app-operation').length === 5");
    check(await evaluate("ranges.length === 1 && !document.querySelector('.app-role')"), 'switching back reuses completed history');
    await evaluate("document.querySelectorAll('.contract-app-list button')[1].click()");
    await until("!!document.querySelector('.app-role')");
    check(await evaluate("document.querySelectorAll('.app-role .ui-address-link').length === 1 && document.querySelector('.app-role').innerText.includes('0x1111')"), 'only active members in blockchain order');
    check(await evaluate("Array.from(document.querySelectorAll('.app-roles thead th'), el => el.textContent).join() === 'Role,Count,Members' && document.querySelector('.app-role td:nth-child(2)').textContent === '1'"), 'role headers and separate member count');
    await send('Page.navigate', {url:baseUrl+'/c/Lock/apps'});
    await ready();
    await until("document.querySelectorAll('.app-operation').length === 5");
    check(await evaluate("creation === '/api/c/creation/' + vault + '?chain=eth'"), 'deployment lookup');
    check(await evaluate("query.stream && !query.max && ranges.length === 1 && !ranges[0].cursor && ranges[0].from === '100' && !('to' in ranges[0])"), 'full deployment to snapshot stream');
    check(await evaluate("window.snapshotBlock === '0x100'"), 'status snapshot uses the indexer head');
    check(await evaluate("query.event.length === 6 && new Set(query.event).size === 6 && query.event.includes('CallScheduled(bytes32,uint256,address,uint256,bytes,bytes32,uint256)') && query.event.includes('RoleGranted(bytes32,address,address)')"), 'signature filter');
    check(await evaluate("Array.from(document.querySelectorAll('.app-operation .ui-badge'), el => el.innerText).join() === 'Cancelled,Executed,Waiting,Blocked,Ready'"), 'states and dependency');
    check(await evaluate("Array.from(document.querySelectorAll('.app-operation-header span'), el => el.textContent).join() === 'Status,Operation ID,Calls,Last event'"), 'operation headers');
    check(await evaluate(`Array.from(document.querySelectorAll('.app-last-event'), el => el.textContent).join() ===
        [1699999600, 1699999500, 1699999000, 1699999000, 1699999000].map(t => new Date(t * 1000).toLocaleString()).join()`), 'latest cancellation, execution and scheduling times');
    check(await evaluate(`Array.from(document.querySelectorAll('.app-operation .ui-badge'))
        .every(badge => badge.classList.contains('ui-badge-' + ({
            Cancelled: 'neutral',
            Executed: 'neutral',
            Waiting: 'warning',
            Blocked: 'warning',
            Ready: 'success'
        })[badge.innerText]))`), 'operation status badge colors');
    const visibleOperations = "Array.from(document.querySelectorAll('.app-operation')).filter(row => row.getClientRects().length).length";
    check(await evaluate(visibleOperations) === 5, 'all operations visible before interacting with filters');
    await evaluate("document.querySelector('.app-filters button:nth-child(2)').click()");
    check(await evaluate("document.querySelectorAll('.app-operation:not([hidden])').length === 1 && !document.querySelector('.app-operation:last-child').hidden"), 'ready filter');
    await evaluate("document.querySelector('.app-filters button').click()");
    check(await evaluate(visibleOperations) === 5, 'all operations visible after resetting the filter');
    await evaluate("document.querySelector('.app-operation:last-child summary').click()");
    check(await evaluate("document.querySelector('.app-operation:last-child summary').innerText.includes('2 calls')"), 'batch call count');
    check(await evaluate("document.querySelector('.app-metric')?.innerText.includes('Minimum delay') && !!document.querySelector('.timelock-app .ui-panel-header button')"), 'metric and refresh available together');
    check(await evaluate("document.querySelectorAll('.app-operation:last-child .app-transaction').length === 1"), 'one scheduling transaction for batch calls');
    check(await evaluate("Array.from(document.querySelectorAll('.app-operation:nth-child(2) .app-transaction a'), link => link.href).join() === [word(50),word(51)].map(hash => 'https://etherscan.io/tx/' + hash).join()"), 'schedule and execution explorer links');
    check(await evaluate("document.querySelector('.app-operation:first-child .app-transaction:last-child a').title === word(52)"), 'cancellation transaction');
    check(await evaluate("!window.abiQuery"), 'lazy ABI queries');
    await evaluate("document.querySelector('.app-operation:nth-child(2) summary').click()");
    await until("document.querySelector('.app-operation:nth-child(2) .app-call summary')?.innerText.includes('Treasury.transfer')");
    await evaluate("document.querySelector('.app-operation:nth-child(2) .app-call summary').click()");
    check(await evaluate("abiQuery === vault + ':0xa9059cbb' && document.querySelectorAll('.app-call .review-args tbody tr').length === 2 && !document.querySelector('.app-call .review-edit-args')"), 'decoded transaction is read-only');
    await until("document.querySelectorAll('.app-operation:last-child .app-call').length === 2");
    await send('Emulation.setDeviceMetricsOverride', { width:1280, height:950, deviceScaleFactor:1, mobile:false });
    await delay(300);
    await screenshot('schedules');
    await evaluate("document.querySelector('.app-operation:last-child .app-operation-actions button.ui-button').click()");
    await until("document.querySelector('.action-form input')?.value === readyId");
    check(await evaluate("document.querySelector('.action-form').innerText.includes('Cancel operation')"), 'cancel by ID');
    check(await evaluate("document.querySelectorAll('.app-prepare-execution').length === 1"), 'only ready operations offer execution');
    await evaluate("document.querySelector('.app-operation:last-child .app-prepare-execution').click()");
    await until("document.querySelector('.action-form .action-call')?.innerText.includes('executeBatch') && !!document.querySelector('.action-form .writer-add:enabled')");
    await evaluate("document.querySelector('.app-actions button').click()");
    await until("!!document.querySelector('.action-form .address-picker')");
    check(await evaluate("document.querySelector('.action-form').innerText.includes('Schedule')"), 'shared action form');
    await send('Emulation.setDeviceMetricsOverride', { width:390, height:800, deviceScaleFactor:1, mobile:false });
    check(await evaluate("document.documentElement.scrollWidth <= innerWidth"), 'fits mobile');
    check(await evaluate(`Array.from(document.querySelectorAll('.app-call .review-args tbody tr')).every(row =>
        row.cells[2].getBoundingClientRect().top >= row.cells[0].getBoundingClientRect().bottom
    )`), 'mobile values use a full row below the argument name and type');
    await screenshot('mobile');
    await evaluate("document.querySelector('.timelock-app .ui-panel-header button').click()");
    await until("ranges.length === 2 && document.querySelectorAll('.app-operation').length === 5");
    await send('Page.navigate', {url:baseUrl+'/c/Lock/apps?public'});
    await ready();
    await until("document.querySelectorAll('.app-operation').length === 5");
    check(await evaluate("query.stream && ranges.length === 1 && ranges[0].from === '100' && !('to' in ranges[0])"), 'single full-range public stream');
    await send('Page.navigate', {url:baseUrl+'/c/Lock/apps?truncated'});
    await ready();
    await until("!!document.querySelector('.ui-notice-error')");
    check(await evaluate("!document.querySelector('.app-operation, .app-role') && !window.snapshotBlock"), 'incomplete stream rejected');
    await send('Page.navigate', {url:baseUrl+'/c/Lock/apps?multiple'});
    await ready();
    await until("document.querySelectorAll('.contract-app-list button').length === 3");
    check(await evaluate("document.querySelector('.contract-tabs .active .tab-count').textContent === '3'"), 'apps counter matches compatible apps');
    check(await evaluate("document.querySelector('.contract-app-list').innerText.includes('Another matching app') && !window.creation"), 'catalog descriptions and no Timelock requests for other IDs');
    await evaluate("document.querySelectorAll('.contract-app-list button')[1].click()");
    await until("document.querySelectorAll('.app-operation').length === 5");
    await evaluate("document.querySelector('.contract-app-list button').click()");
    await until("!document.querySelector('.timelock-app')");
    check(await evaluate("document.querySelector('.contract-app-list button').getAttribute('aria-pressed') === 'true'"), 'switch app by ID');
    await send('Page.navigate', {url:baseUrl+'/c/Lock/apps?app=timelock&unverified&multiple'});
    await ready();
    await until("document.querySelectorAll('.app-operation').length === 5");
    check(await evaluate("window.defaultAbi && document.body.innerText.includes('Unverified ABI') && document.querySelector('.contract-app-list [aria-pressed=true]').innerText.includes('TimelockController')"), 'explicit app uses its default ABI and selects the requested app');
    await send('Page.navigate', {url:baseUrl+'/c/Lock/apps?app=timelock&unverified&noDefault'});
    await ready();
    await until("!!document.querySelector('.app-actions button')");
    check(await evaluate("!window.creation && !document.querySelector('.ui-notice-error') && document.body.innerText.includes('An event ABI is required')"), 'app stays available without a default ABI');
    await send('Page.navigate', {url:baseUrl+'/c/Lock/apps?app=access-control&accessOnly'});
    await ready();
    await until("document.querySelectorAll('.role-change').length === 5");
    check(await evaluate("!window.snapshotBlock && ranges.length === 1 && query.event.length === 3 && query.event.every(name => name.startsWith('Role'))"), 'standalone Access Control requests only role events and needs no contract state reads');
    check(await evaluate("document.querySelector('.role-change').innerText.includes('Admin changed') && document.querySelector('.role-change a').href.endsWith(word(60))"), 'latest admin change and transaction link');
    await send('Page.navigate', {url:baseUrl+'/c/Lock/apps?unsupported'});
    await ready();
    await until("document.body.innerText.includes('No apps match')");
    check(await evaluate("!window.query && !window.creation"), 'unsupported ABI makes no event request');
};

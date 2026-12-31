const fs=require('fs'),assert=require('assert');
(async()=>{
const ts=require('typescript');
const httpSource=ts.transpileModule(fs.readFileSync('src/www/clients/HttpClient.ts','utf8'),{compilerOptions:{target:99,module:99}}).outputText;
const httpUrl='data:text/javascript;base64,'+Buffer.from(httpSource).toString('base64');
const {HttpClient,HttpError}=await import(httpUrl);
const intentSource=ts.transpileModule(fs.readFileSync('src/www/clients/IntentsClient.ts','utf8'),{compilerOptions:{target:99,module:99}}).outputText.replace("'./HttpClient'",JSON.stringify(httpUrl));
const {IntentsClient}=await import('data:text/javascript;base64,'+Buffer.from(intentSource).toString('base64'));
let calls=[];let response=()=>new Response(JSON.stringify({key:'a/b'}),{status:200});
const http=new HttpClient('/api/',async(url,options)=>{calls.push({url,options});return response()});
const client=new IntentsClient(http);
assert.deepEqual(await client.getIntent('a/b'),{key:'a/b'});assert.equal(calls[0].url,'/api/intent/a%2Fb/view');
await client.submitIntentReceipt('a/b',{transactionHash:'0x123'});assert.equal(calls[1].options.method,'POST');assert.deepEqual(JSON.parse(calls[1].options.body),{transactionHash:'0x123'});
await client.submitIntentReceipt('a/b',{receipt:{blockNumber:123n}});assert.deepEqual(JSON.parse(calls[2].options.body),{receipt:{blockNumber:'0x7b'}});
assert.throws(()=>client.submitIntentReceipt('x',{}),/required/);assert.throws(()=>client.getIntent(''),/required/);
response=()=>new Response(JSON.stringify({error:{message:'Intent not found'}}),{status:404});await assert.rejects(client.getIntent('x'),/Intent not found/);
response=()=>new Response('not json',{status:200});await assert.rejects(client.getIntent('x'),/Invalid JSON/);
response=()=>new Response('{}');
const signal=new AbortController().signal;
await http.get('/items?keep=yes#section',{params:{q:'a & b',enabled:false,count:0,skip:null,tag:['one','two']},signal});
assert.equal(calls.at(-1).url,'/api/items?keep=yes&q=a+%26+b&enabled=false&count=0&tag=one&tag=two#section');
assert.equal(calls.at(-1).options.signal,signal);
await http.post({url:'items',params:{page:2},body:{value:1n}});
assert.equal(calls.at(-1).url,'/api/items?page=2');
assert.equal(calls.at(-1).options.body,'{"value":"0x1"}');
await http.get('https://example.test/items');assert.equal(calls.at(-1).url,'https://example.test/items');
response=()=>new Response(null,{status:204});assert.equal(await http.get('/empty'),null);
response=()=>new Response('Unavailable',{status:503});await assert.rejects(http.get('/failed'),e=>e instanceof HttpError && e.status===503 && e.message==='Unavailable');
response=()=>new Response('[]'); assert.deepEqual(await client.getIntents(),[]); assert.equal(calls.at(-1).url,'/api/intents/list');
const capture = async url => {
    calls.push({url});
    return new Response('{}');
};
await new HttpClient(undefined, capture).get('/config');
assert.equal(calls.at(-1).url, '/api/config');
globalThis.document = {
    querySelector(selector) {
        assert.equal(selector, 'meta[name="0xweb-api"]');
        return {content: 'https://api.0xweb.org/api'};
    }
};
try {
    await new HttpClient(undefined, capture).post({url:'c/events-parsed', body:{}});
    assert.equal(calls.at(-1).url, 'https://api.0xweb.org/api/c/events-parsed');
} finally {
    delete globalThis.document;
}
console.log('IntentsClient and HttpClient tests passed');
})().catch(e=>{console.error(e);process.exit(1)});

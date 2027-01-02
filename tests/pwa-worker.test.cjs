const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const file=process.argv[2], take=file.includes('take-sw'), origin='https://example.test';
let handlers={},cached=new Map(),network=true,response=new Response('new',{headers:{'content-type':take?'text/html':'image/png'}}),fetches=0;
const cache={put:async(k,v)=>{cached.set(typeof k==='string'?k:k.url,v)},match:async(k)=>cached.get(typeof k==='string'?k:k.url)};
const self={registration:{scope:origin+'/'},location:{origin},skipWaiting:async()=>{},clients:{claim:async()=>{}},addEventListener:(k,v)=>handlers[k]=v};
vm.runInNewContext(fs.readFileSync(file,'utf8'),{self,URL,Response,caches:{open:async()=>cache,keys:async()=>[],delete:async()=>true},fetch:async()=>{fetches++;if(!network)throw Error('offline');return response.clone()}});
async function req(url,opts={}){let result;handlers.fetch({request:{url,method:'GET',mode:take?'navigate':'cors',destination:take?'document':'image',...opts},respondWith:p=>result=p});return result}
(async()=>{
 const url=origin+(take?'/':'/kup-192.png');
 for(const route of ['/api/analyze','/api/payment','/bronze','/?birth=2000','/other','/take-sw.js']){
   assert.equal(await req(origin+route),undefined,route)
 }
 assert.equal(await req(url,{method:'POST'}),undefined);
 assert.equal(await req('https://other.test'+(take?'/':'/kup-192.png')),undefined);
 if(!take)assert.equal(await req(url,{destination:'document'}),undefined);
 assert.equal(await(await req(url)).text(),'new');
 assert.equal(fetches,1);assert.equal(cached.size,1);
 response=new Response('fresh',{headers:{'content-type':take?'text/html':'image/png'}});
 assert.equal(await(await req(url)).text(),'fresh');assert.equal(fetches,2);
 network=false;assert.equal(await(await req(url)).text(),'fresh');assert.equal(fetches,3);
 console.log('PASS:',file,'rejects inputs/payment/query/nonmatching requests; online fetch wins; offline fallback only allowed resource');
})().catch(e=>{console.error(e);process.exitCode=1})

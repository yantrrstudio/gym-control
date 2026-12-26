import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
if(!globalThis.crypto)globalThis.crypto=webcrypto;
import worker from '../worker/index.js';
const tabs=['members','payments','plans','outbox','reports','errors'];
const authConfig={GYM_OWNER_USERNAME:'fixture-owner',GYM_OWNER_PASSWORD:'fictional-test-only-long-password'};
const key='fictional-test-only-long-read-key';
const req=(path='/api/crm',method='GET',token='')=>new Request('https://example.test'+path,{method,headers:token?{Authorization:'Basic '+Buffer.from(token).toString('base64')}:{}});
const owner=authConfig.GYM_OWNER_USERNAME+':'+authConfig.GYM_OWNER_PASSWORD;
assert.equal((await worker.fetch(req(),{})).status,503);
assert.equal((await worker.fetch(req(),authConfig)).status,401);
assert.equal((await worker.fetch(req('/','GET','wrong:password'),authConfig)).status,401);
assert.equal((await worker.fetch(new Request('http://example.test/'),authConfig)).status,403);
assert.equal((await worker.fetch(req('/api/crm','POST',owner),authConfig)).status,405);
assert.equal((await worker.fetch(req('/api/crm','GET',owner),authConfig)).status,503);
assert.equal((await worker.fetch(req('/','GET',owner),authConfig)).status,200);
const cfg=await (await worker.fetch(req('/api/config','GET',owner),{...authConfig,GYM_CRM_WORKBOOK_URL:'javascript:alert(1)'})).json();
assert.equal(cfg.workbook,'');
const realFetch=globalThis.fetch;
globalThis.fetch=async(url,opt)=>{assert.equal(url,'https://example.test/webhook/dashboard');assert.equal(opt.headers['X-Gym-Dashboard-Key'],key);assert.equal(opt.redirect,'error');return Response.json({...Object.fromEntries(tabs.map(t=>[t,[]])),settings:[{private:'excluded'}]})};
try{
 const res=await worker.fetch(req('/api/crm','GET',owner),{...authConfig,GYM_N8N_READ_URL:'https://example.test/webhook/dashboard',GYM_DASHBOARD_KEY:key});
 assert.equal(res.status,200);const body=await res.json();for(const t of tabs)assert(Array.isArray(body[t]));assert(!('settings' in body));assert.match(res.headers.get('Cache-Control'),/no-store/);
 console.log('PASS owner authentication, HTTPS, fail-closed configuration, read-only behavior, safe links and CRM response shape');
}finally{globalThis.fetch=realFetch}

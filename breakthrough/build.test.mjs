import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {classify,observe} from './metrics.mjs';
const require=createRequire(import.meta.url);
const input=require('../data/networks.json');
const {out}=require('./build.cjs').generate(input);
const records=JSON.parse(out['api/v1/index.json']).records;
test('ties, ranks and unknown stages',()=>{
 assert.equal(records.length,input.snapshot.total);
 for(const n of records){
 assert.equal(n.rank,n.stage===null?null:1+records.filter(x=>x.stage>n.stage).length);
 assert.deepEqual(JSON.parse(out['api/v1/'+n.id+'.json']),n);
 }
});
test('five complete report pages',()=>{
 for(const l of ['en','ru','de','es','tr'])assert.match(out['reports/'+l+'.html'],/plan=team/);
});
for(const lang of ['ru','en'])test(lang+' directory and cards',()=>{
 const page=out[lang+'.html'];
 assert.match(page,/hreflang="ru"/);
 assert.ok(out['sitemap.xml'].includes('/'+lang+'.html'));
 for(const n of records){
 const file='cards/'+lang+'-'+n.id+'.html';
 assert.ok(page.includes(file));
 assert.ok(out[file].includes('/authority/'+lang+'/'+n.ticker.toLowerCase()+'.html'));
 assert.ok(!out[file].includes('<script'));
 }
});
const response=new Response('',{headers:{'Content-Type':'text/html'}});
const request=(headers={})=>new Request('https://lattivane.com/breakthrough/ru.html?private=test',{headers:{'Sec-Fetch-Dest':'document',...headers}});
test('skip opt-outs, previews, frames and errors',()=>{
 for(const h of [{DNT:'1'},{'Sec-GPC':'1'},{'User-Agent':'Googlebot'},{'Sec-Fetch-Dest':'iframe'},{Purpose:'prefetch'}])assert.equal(classify(request(h),response),null);
 assert.equal(classify(request(),new Response('',{status:404})),null);
});
test('only day and page are bound, response stays unchanged',async()=>{
 let pending,values;
 const db={prepare:()=>({bind:(...x)=>x}),batch:v=>{values=v}};
 assert.equal(observe(request(),response,db,{waitUntil:p=>pending=p}),response);
 await pending;
 assert.match(values[0][0],/^\d{4}-\d{2}-\d{2}$/);
 assert.deepEqual(values,[[values[0][0],'ranking'],[values[0][0]]]);
 assert.equal(observe(request(),response),response);
});
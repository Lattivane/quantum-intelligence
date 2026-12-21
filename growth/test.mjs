import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {compare,network,validate} from './js/index.mjs'
const data=JSON.parse(readFileSync(new URL('../data/networks.json',import.meta.url)))
const local=async url=>({ok:true,json:async()=>({...data.networks.find(r=>url.endsWith('/'+r.ticker+'.json')),schema:1,snapshot:data.snapshot.reviewed})})
const result=await compare([' btc ','TLOS'],local)
assert.deepEqual(result.map(r=>r.stage),[1,null])
for(const x of [[],['../BTC'],['btc','BTC'],Array(6).fill('BTC')])await assert.rejects(compare(x,local))
for(const stage of [false,6,'1'])assert.throws(()=>validate({...result[0],stage},'BTC'))
await assert.rejects(network('A',async()=>({ok:false,status:404})))
await assert.rejects(compare(['BTC','ETH'],async url=>({ok:true,json:async()=>({...await (await local(url)).json(),snapshot:url.endsWith('ETH.json')?'2026-01-01':'2026-02-01'})})))

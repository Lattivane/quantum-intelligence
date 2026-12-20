import {readFileSync as read} from 'node:fs'
import assert from 'node:assert/strict'
import {compare} from './sdk.mjs'
const folder=process.argv[2]+'/observatory/'
const d=JSON.parse(read(folder+'v1.json'))
assert.equal(d.networks.length,100)
assert.equal(d.networks.filter(r=>r.stage==null).length,47)
assert.equal(compare(d,['btc','ETH','ALGO','SUI','A']).at(-1).stage,null)
for(const bad of [[],['BTC','btc'],['?'],['A','BTC','ETH','SUI','ADA','ALGO']]) assert.throws(()=>compare(d,bad))
for(const row of d.networks){
  assert.equal(row.history.at(-1)[1],row.stage)
  assert.ok(row.sources.includes(row.check.url))
  for(const lang of ['en','ru']){
    const s=read(folder+lang+'-'+row.ticker+'.html','utf8')
    assert.ok(s.includes('/authority/'+lang+'/'+row.ticker.toLowerCase()+'.html'))
    assert.ok(!s.includes('<script'))
  }
}
console.log('100 passports, 200 widget variants, SDK OK')

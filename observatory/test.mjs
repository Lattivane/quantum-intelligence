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
import sync from './sync.js'
const journal={schema:1,snapshot:d.snapshot.reviewed,records:d.networks.map(r=>({...r.check}))}
const copy=structuredClone(d)
const now=Date.parse('2027-01-03T00:00:00Z')
journal.records[0].checked='2027-01-02'
journal.records[0].stage=4
for(const patch of [{ticker:'unknown'},{url:'https://example.org/'},{checked:'2027-02-31'},{checked:'2031-02-01'},{status:'verified'},journal.records[0]]){
  const bad=structuredClone(journal)
  Object.assign(bad.records.at(-1),patch)
  assert.throws(()=>sync.merge(copy,bad,now))
  assert.deepEqual(copy,d)
}
sync.merge(copy,journal,now)
assert.equal(copy.networks[0].check.checked,'2027-01-02')
assert.equal(copy.networks[0].stage,d.networks[0].stage)
journal.records[0].checked='2027-01-01'
sync.merge(copy,journal,now)
assert.equal(copy.networks[0].check.checked,'2027-01-02')
const saved=global.fetch
const clock=Date.now
Date.now=()=>now
global.fetch=async()=>{throw Error('offline')}
assert.equal(await sync.refresh(copy),false)
global.fetch=async()=>({ok:true,json:async()=>journal})
assert.equal(await sync.refresh(copy),true)
global.fetch=saved
Date.now=clock
console.log('Atomic refresh, validation, rollback protection and offline fallback OK')

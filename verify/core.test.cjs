const assert=require('node:assert/strict');
const test=require('node:test');
const v=require('./core.js');
const data=v.validate(require('./snapshot.json'));
test('canonical dated counts',()=>{assert.equal(data.snapshot.reviewed,'2026-12-18');assert.equal(data.networks.length,100);assert.deepEqual([null,1,2,3,4].map(s=>data.networks.filter(r=>r.stage===s).length),[47,41,6,5,1])});
test('all stages and claims',()=>{for(const s of [null,0,1,2,3,4])for(const [i,c] of v.codes.entries()){assert.equal(v.evaluate({stage:s},c),c==='secure'?'out_of_scope':s===null?'insufficient':s>=i+1?'documented':'not_established')}});
test('card keeps sources, original date and scope',()=>{for(const record of data.networks){const c=v.card(data,record.ticker,'mainnet');assert.deepEqual(c.sources,record.sources);assert.equal(c.stage,record.stage);assert.equal(c.reviewed,data.snapshot.reviewed)}assert.throws(()=>v.card(data,'not-a-network','testing'))});
test('watchlist compares sources and date independently',()=>{const b=v.baseline(data,'BTC');assert.deepEqual(v.changes(b,b),[]);assert.deepEqual(v.changes(b,{...b,sources:[...b.sources].reverse()}),[]);assert.deepEqual(v.changes(b,{...b,stage:2}),['stage']);assert.deepEqual(v.changes(b,{...b,sources:[]}),['sources']);assert.deepEqual(v.changes(b,{...b,reviewed:'2026-12-24'}),['date']);assert.deepEqual(v.changes(b,null),['missing']);assert.deepEqual(v.changes(b,{...b,reviewed:'2026-12-01'}),['older_snapshot']);});
test('rejects duplicate ticker and invalid sources',()=>{assert.throws(()=>v.validate({...data,networks:[...data.networks,data.networks[0]]}));assert.throws(()=>v.validate({...data,networks:data.networks.map((r,i)=>i===0?{...r,sources:['javascript:alert(1)']}:r)}));});


const assert=require('node:assert/strict')
const compare=require('./review.js')
const r={key:'BTC',stage:1,urls:['https://example.org','https://example.net']}
const p={version:1,rows:[r]}
assert.deepEqual(compare(p,[{...r,urls:r.urls.slice().reverse()}]),['same'])
assert.deepEqual(compare(p,[{...r,stage:2}]),['stage'])
assert.deepEqual(compare(p,[{...r,urls:[]}]),['sources'])
assert.deepEqual(compare(p,[{...r,key:'ETH'}]),['added'])
for(const rows of [[],[r,r],[{...r,key:'<html>'}],[{...r,stage:6}],[{...r,urls:[{}]}]])assert.throws(()=>compare({version:1,rows},[r]))
console.log('9 checks passed')

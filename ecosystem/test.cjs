const assert=require('node:assert/strict')
const LV=require('./core.js')
const rows=[
 {id:'LV-A',slug:'a',symbol:'A',stage:4,rank:1,candidate:false,sources:['https://example.org'],check:{url:'https://example.org',checked:'2026-12-21',status:'excerpt'}},
 {id:'LV-B',slug:'b',symbol:'B',stage:4,rank:1,candidate:false},
 {id:'LV-C',slug:'c',symbol:'C',stage:1,rank:3,candidate:false},
 {id:'LV-D',slug:'d',symbol:'D',stage:null,rank:null,candidate:false},
 {id:'LV-E',slug:'e',symbol:'A',stage:null,rank:null,candidate:true}
]
assert.equal(LV.index(rows).size,5)
assert.throws(()=>LV.index([...rows,rows[0]]))
assert.throws(()=>LV.index([{...rows[4],rank:1,stage:2}]))
assert.throws(()=>LV.index([{...rows[0],rank:2}]))
const r=rows[0],seen=LV.stamp(r)
assert.deepEqual(LV.changes(r,seen,true),[])
assert.deepEqual(LV.changes({...r,stage:3},seen,true),['stage'])
assert.deepEqual(LV.changes({...r,editorial:{reviewed:'2026-12-22',en:'New note'}},seen,true),['review'])
const newer={...r,check:{...r.check,checked:'2026-12-22',status:'unconfirmed'}}
assert.deepEqual(LV.changes(newer,seen,true),['source','checked'])
assert.deepEqual(LV.changes(r,LV.stamp(newer),false),[])
assert.ok(LV.csv([{...r,name:'=SUM(1)'}]).includes("'=SUM"))

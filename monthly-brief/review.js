'use strict'
function reviewChanges(previous,current){
 if(previous.version!==1||!Array.isArray(previous.rows)||previous.rows.length<1||previous.rows.length>20)throw Error()
 const map=new Map()
 for(const r of previous.rows){
  if(!r||typeof r.key!=='string'||!/^[A-Z0-9-]{1,24}$/.test(r.key)||map.has(r.key)||!Number.isInteger(r.stage)||r.stage<0||r.stage>4||!Array.isArray(r.urls)||r.urls.some(u=>typeof u!=='string'))throw Error()
  map.set(r.key,r)
 }
 return current.map(r=>{
  const old=map.get(r.key)
  if(!old)return 'added'
  if(old.stage!==r.stage)return 'stage'
  return JSON.stringify([...old.urls].sort())!==JSON.stringify([...r.urls].sort())?'sources':'same'
 })
}
if(typeof module!=='undefined')module.exports=reviewChanges

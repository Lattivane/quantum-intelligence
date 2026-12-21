'use strict'
const LV = (() => {
 function index(rows){
  const map=new Map(rows.map(r=>[r.slug,r]))
  if(map.size!==rows.length||new Set(rows.map(r=>r.id)).size!==rows.length)throw Error('Duplicate passport')
  for(const r of rows){
   if(!/^[a-z0-9-]+$/.test(r.slug)||r.id!=='LV-'+r.slug.toUpperCase()||![null,0,1,2,3,4].includes(r.stage)||(r.candidate&&r.stage!==null))throw Error('Invalid passport')
   const expected=r.stage===null?null:1+rows.filter(x=>x.stage!==null&&x.stage>r.stage).length
   if(r.rank!==expected)throw Error('Invalid rank')
  }
  return map
 }
 function stamp(r){
  return {stage:r.stage,candidate:r.candidate,review:r.editorial?.reviewed||'',note:r.editorial?.en||'',date:r.check?.checked||'',status:r.check?.status||'',url:r.check?.url||r.sources[0]}
 }
 function changes(r,before,online){
  if(!before)return []
  const after=stamp(r), result=[]
  if(before.stage!==after.stage||before.candidate!==after.candidate)result.push('stage')
  if(before.review!==after.review||before.note!==after.note)result.push('review')
  if((online||r.candidate||after.date>before.date)&&after.date>=before.date){
   if(before.url!==after.url||before.status!==after.status)result.push('source')
   if(after.date>before.date)result.push('checked')
  }
  return result
 }
 function csv(rows){
  const quote=x=>'"'+String(x??'').replace(/^[=+@-]/,m=>"'"+m).replaceAll('"','""')+'"'
  return ['passport_id,name,symbol,chain,candidate,stage,rank,snapshot,source,checked',...rows.map(r=>[r.id,r.name,r.symbol,r.chain,r.candidate,r.stage,r.rank,r.date,r.check?.url||r.sources[0],r.check?.checked].map(quote).join(','))].join('\r\n')
 }
 return {index,stamp,changes,csv}
})()
if(typeof module!=='undefined')module.exports=LV

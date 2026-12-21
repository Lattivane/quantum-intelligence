import {readFile} from 'node:fs/promises'
const [, ,path,...ids]=process.argv
async function load(){
 if(path&&path!=='-')return JSON.parse(await readFile(path,'utf8'))
 const res=await fetch('https://lattivane.com/ecosystem/catalog.json',{signal:AbortSignal.timeout(15000)})
 if(!res.ok)throw Error('HTTP '+res.status)
 return res.json()
}
const data=await load()
const rows=new Map(data.records.map(r=>[r.id,r]))
if(data.schema!==1||rows.size!==data.records.length)throw Error('Invalid catalog')
for(const id of ids.length?ids:['LV-BTC','LV-ETH']){
 const r=rows.get(id.toUpperCase())
 if(!r)throw Error('Unknown passport '+id)
 console.log([r.id,r.name,r.label,r.date,r.sources[0]].join(' | '))
}

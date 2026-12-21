import {readFile} from 'node:fs/promises'
const doc=process.argv.includes('--live')?await fetch('https://lattivane.com/ecosystem/catalog.json',{signal:AbortSignal.timeout(15000)}).then(r=>{if(!r.ok)throw Error(r.status);return r.json()}):JSON.parse(await readFile(new URL('catalog.json',import.meta.url)))
const rows=doc.records
if(doc.schema!==1||rows.length!==new Set(rows.map(r=>r.id)).size||rows.some(r=>r.candidate&&r.stage!==null))throw Error('Unexpected catalog')
const indexed=rows.filter(r=>!r.candidate)
console.log('Snapshot',doc.snapshot)
console.log('Indexed',indexed.length,'Classified',indexed.filter(r=>r.stage!==null).length,'Candidates',rows.length-indexed.length)

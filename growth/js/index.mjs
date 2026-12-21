const root='https://lattivane.com/growth/v1/'
export function ticker(value){
  if(typeof value!=='string'||!/^[a-z0-9]+(-[a-z0-9]+)*$/i.test(value.trim())) throw TypeError('Invalid network symbol')
  return value.trim().toUpperCase()
}
export function validate(row,symbol){
  if(row?.schema!==1||row.ticker!==ticker(symbol)||![null,0,1,2,3,4].includes(row.stage)||
     typeof row.snapshot!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(row.snapshot)||
     !Array.isArray(row.sources)||!row.sources.length||!row.sources.every(u=>typeof u==='string'&&u.startsWith('https://')))
    throw TypeError('Unexpected record')
  return row
}
export async function network(symbol,read=fetch){
  const id=ticker(symbol)
  const r=await read(root+id+'.json',{signal:AbortSignal.timeout(10000),credentials:'omit',referrerPolicy:'no-referrer'})
  if(!r.ok)throw Error('HTTP '+r.status)
  return validate(await r.json(),id)
}
export async function compare(symbols,read=fetch){
  if(!Array.isArray(symbols)||!symbols.length||symbols.length>5||new Set(symbols.map(ticker)).size!==symbols.length)throw RangeError('Choose 1–5 distinct networks')
  const rows=await Promise.all(symbols.map(k=>network(k,read)))
  if(new Set(rows.map(r=>r.snapshot)).size>1)throw Error('Mixed snapshots')
  return rows
}

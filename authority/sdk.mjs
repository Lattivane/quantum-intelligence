export function passports(data){
 if(data.schema!==1||!Array.isArray(data.records))throw Error('Unsupported catalog');
 const byId=new Map(data.records.map(r=>[r.id,r]));
 if(byId.size!==data.records.length)throw Error('Duplicate passport ID');
 return {
   get:id=>byId.get(id.trim().toUpperCase())??null,
   ranked:()=>data.records.filter(r=>Number.isInteger(r.rank)).sort((a,b)=>a.rank-b.rank),
   find:text=>data.records.filter(r=>[r.name,r.id,r.symbol].some(v=>v.toLowerCase().includes(text.toLowerCase())))
 };
}

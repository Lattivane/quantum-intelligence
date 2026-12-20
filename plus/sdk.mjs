export function directory(feed) {
  if(feed.schema!==1 || !Array.isArray(feed.records)) throw Error('Unsupported feed');
  const entries=new Map(feed.records.map(x=>[x.slug,x]));
  if(entries.size!==feed.records.length) throw Error('Duplicate identifier');
  return {
    find:key=>entries.get(key.trim().toLowerCase())??null,
    candidates:()=>feed.records.filter(x=>x.candidate),
    compare(keys){
      if(!keys.length||keys.length>10||new Set(keys).size!==keys.length)throw Error('Choose 1–10 distinct IDs');
      return keys.map(k=>{if(!entries.has(k))throw Error('Unknown ID');return entries.get(k)});
    }
  };
}

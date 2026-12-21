const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const read=name=>fs.readFileSync(process.argv[2]+'/expansion/'+name,'utf8')
const data=JSON.parse(read('records.json'))
assert.equal(Object.keys(data.languages).length,15)
async function test(lang){
 const page=read(lang+'.html')
 const els={}
 const el=id=>els[id]??={selectedIndex:0,value:'',getContext:()=>new Proxy({createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]||(()=>{})})}
 const scope={document:{getElementById:el,documentElement:{lang,dir:lang==='ar'?'rtl':'ltr'},querySelector:el},URL,URLSearchParams,Blob,location:{search:'?net=BTC,ETH',hash:''},history:{replaceState(){}},fetch:async p=>({ok:false,json:async()=>p==='records.json'?data:{}}),console}
 await vm.runInNewContext(read('app.js'),scope)
 for(const id of Object.keys(els))assert(page.includes('id="'+id+'"')||id==='canvas',id)
 assert.equal(el('total').textContent,'100 / 100')
 el('role').selectedIndex=1;el('role').onchange()
 assert.equal(el('total').textContent,'47 / 100')
 for(const r of data.records){
  el('pick').onchange({target:{value:r.ticker}})
  assert(el('snippet').value.includes('net='+r.ticker+'">'))
  assert(el('snippet').value.includes(data.languages[lang][4+(r.stage??0)]))
  assert(!el('focus').innerHTML.includes('undefined'))
 }
 assert(el('add').disabled)
}
Promise.all(Object.keys(data.languages).map(test)).then(()=>console.log('15 locales × 100 passports, widgets, comparison and open-record filter passed'))

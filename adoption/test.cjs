const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const store=new Map()
async function open(hash='',stage=1){
 const ids={}
 class Node{
  constructor(){this.selectedIndex=0;this.children=[]}
  append(...els){this.children.push(...els)}
  add(){}
  replaceChildren(){this.children=[]}
  getAttribute(k){return this[k]}
 }
 const el=k=>ids[k]??=new Node()
 const records=['BTC','ETH','SOL'].map(ticker=>({ticker,network:ticker,stage,sources:[]}))
 const ctx={location:{hash,origin:'https://example.org',pathname:'/ru.html'},history:{replaceState(){}},navigator:{},document:{documentElement:{lang:'ru'},getElementById:el,createElement:()=>new Node()},Option:Node,URL,URLSearchParams,Blob,AbortSignal,localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},fetch:async()=>({ok:true,json:async()=>({records,snapshot:'test'})})}
 vm.runInNewContext(fs.readFileSync(__dirname+'/app.js','utf8'),ctx)
 await new Promise(resolve=>setImmediate(resolve))
 return el
}
;(async()=>{
 let el=await open()
 assert.equal(el('rows').children.length,2)
 el('add').onclick()
 el('save').onclick()
 assert.equal(el('message').textContent,'Сохранено')
 el=await open('#list=SOL,SOL,INVALID')
 assert.equal(el('rows').children.length,1)
 el=await open('',2)
 assert.match(el('status').textContent,/3\/20 · Изменения 3/)
 await el('run').onclick()
 assert.match(el('result').textContent,/BTC/)
 el('clear').onclick()
 assert.equal(store.size,0)
 console.log('watchlist tests passed')
})()

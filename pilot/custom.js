'use strict'
function selection(hash,allowed){
 const params=new URLSearchParams(hash.slice(1))
 const keys=[...new Set((params.get('list')||'').toUpperCase().split(',').filter(k=>allowed.has(k)))].slice(0,20)
 return {keys:keys.length?keys:['BTC','ETH','SOL'],role:['0','1','2'].includes(params.get('role'))?Number(params.get('role')):0}
}
if(typeof module!=='undefined')module.exports=selection
if(typeof document!=='undefined')(()=>{
 const by=id=>document.getElementById(id)
 const en=document.documentElement.lang==='en'
 const t=(a,b)=>en?a:b
 const pool=new Map([...by('catalog').content.querySelectorAll('article')].map(a=>[a.dataset.key,a]))
 const picker=by('network'),role=by('role')
 let chosen
 function draw(){
  const nodes=[...chosen].map(k=>{
   const article=pool.get(k).cloneNode(true)
   const remove=document.createElement('button')
   remove.className='screen'
   remove.textContent=t('Remove ','Убрать ')+k
   remove.disabled=chosen.size===1
   remove.onclick=()=>{chosen.delete(k);draw()}
   article.append(remove)
   return article
  })
  by('entries').replaceChildren(...nodes)
  by('sample').hidden=[...chosen].join(',')!=='BTC,ETH,SOL'
  by('heading').textContent=t('Research brief','Отчёт')+' · '+role.selectedOptions[0].textContent+' · '+chosen.size+'/20'
  by('shareStatus').textContent=''
  by('addNetwork').disabled=chosen.has(picker.value)||chosen.size>=20
  const hash='#list='+[...chosen].join(',')+'&role='+role.selectedIndex
  by('otherLang').hash=hash
  by('goList').href='/adoption/'+(en?'en':'ru')+'#list='+[...chosen].join(',')
  try{history.replaceState(null,'',location.pathname+location.search+hash)}catch{}
  by('shareBrief').onclick=async()=>{
   const address=location.origin+location.pathname+hash
   try{await navigator.clipboard.writeText(address);by('shareStatus').textContent=t('Copied','Скопировано')}
   catch{by('shareStatus').textContent=address}
  }
 }
 function restore(hash){
  const state=selection(hash,pool)
  chosen=new Set(state.keys)
  role.selectedIndex=state.role
  role.dispatchEvent(new Event('change'))
 }
 role.addEventListener('change',draw)
 picker.onchange=()=>{by('addNetwork').disabled=chosen.has(picker.value)||chosen.size>=20}
 by('addNetwork').onclick=()=>{if(chosen.size<20&&pool.has(picker.value)){chosen.add(picker.value);draw()}}
 by('defaults').onclick=()=>restore('')
 window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#list='))restore(location.hash)})
 restore(location.hash)
 by('controls').hidden=false
})()

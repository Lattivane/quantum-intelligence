'use strict'
const $=id=>document.getElementById(id)
const lang=document.documentElement.lang,ru=lang==='ru',tr=(a,b)=>ru?b:a
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const link=(url,title)=>'<a href="'+esc(url)+'">'+esc(title)+'</a>'
const params=new URLSearchParams(location.search)
async function run(){
 const d=await (await fetch('records.json')).json()
 const rows=d.records,labels=d.languages[lang],ids=new Map(rows.map(r=>[r.ticker,r]))
 const stage=r=>labels[4+(r.stage??0)],color=r=>['#a8bcd5','#a2c6ff','#c6abff','#43dbc1','#ffe393'][r.stage??0]
 const path=k=>lang+'.html?net='+encodeURIComponent(k)
 const review=k=>'/review-lab/index.html?lang='+(ru?'ru':'en')+'&network='+k
 let selected=[...new Set((params.get('net')||'BTC,ETH,ALGO').toUpperCase().split(',').filter(k=>ids.has(k)))].slice(0,5)
 if(!selected.length)selected=['BTC']
 const choose=k=>{selected=[k,...selected.filter(x=>x!==k)].slice(0,5);render()}
 const c=document.querySelector('canvas'),ctx=c.getContext('2d')
 const sorted=rows.slice().sort((a,b)=>(b.stage??-1)-(a.stage??-1))
 let angle=0,tilt=.12,points=[],drag
 function draw(){
  ctx.clearRect(0,0,800,800)
  const glow=ctx.createRadialGradient(320,270,5,400,400,365)
  glow.addColorStop(0,'#234765');glow.addColorStop(.83,'#09162d');glow.addColorStop(1,'#265574')
  ctx.fillStyle=glow;ctx.beginPath();ctx.arc(400,400,360,0,7);ctx.fill()
  ctx.strokeStyle='#94ccff38'
  for(let i=1;i<=8;i++){ctx.beginPath();ctx.ellipse(400,400,360,i*42,angle*.15,0,7);ctx.stroke()}
  points=sorted.map((r,i)=>{
   const y=(i+.5)/50-1,a=i*2.399963+angle,b=Math.sqrt(1-y*y),z=b*Math.sin(a)
   return {r,x:400+353*b*Math.cos(a),y:400+353*(y*Math.cos(tilt)-z*Math.sin(tilt)),z:z*Math.cos(tilt)+y*Math.sin(tilt)}
  }).sort((a,b)=>a.z-b.z)
  for(const {r,x,y,z} of points){
   const active=selected.includes(r.ticker)
   ctx.globalAlpha=active?1:.6+.38*z;ctx.fillStyle=color(r)
   ctx.beginPath();ctx.arc(x,y,active?13:7+z*3,0,7);ctx.fill()
   if(active){ctx.strokeStyle='white';ctx.stroke();ctx.font='bold 22px system-ui';ctx.textAlign=x>620?'right':'left';ctx.fillStyle='white';ctx.fillText(r.ticker,x+(x>620?-18:18),y+7)}
  }
  ctx.globalAlpha=1
 }
 c.onpointerdown=e=>{drag=[e.clientX,e.clientY,angle,tilt];c.setPointerCapture(e.pointerId)}
 c.onpointermove=e=>{if(drag){angle=drag[2]+(e.clientX-drag[0])*.012;tilt=drag[3]+(e.clientY-drag[1])*.012;draw()}}
 c.onpointercancel=()=>drag=null
 c.onpointerup=e=>{
  if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<6){
   const b=c.getBoundingClientRect(),s=800/Math.min(b.width,b.height)
   const hit=points.slice().reverse().find(p=>Math.hypot(p.x-400-(e.clientX-b.left-b.width/2)*s,p.y-400-(e.clientY-b.top-b.height/2)*s)<19)
   if(hit)choose(hit.r.ticker)
  }drag=null
 }
 const choices=rs=>rs.map(r=>'<option value="'+r.ticker+'">'+esc(r.network)+' · '+r.ticker+'</option>').join('')
 const tally={}
 for(const r of rows)tally[stage(r)]=(tally[stage(r)]||0)+1
 $('legend').innerHTML=Object.entries(tally).map(([k,v])=>'<span>'+esc(k)+' · '+v+'</span>').join('')
 $('pick').innerHTML=choices(rows)
 $('pick').onchange=e=>choose(e.target.value)
 $('language').onchange=e=>location.assign(e.target.value+'.html?net='+selected.join(','))
 $('add').onchange=e=>{if(e.target.value&&selected.length<5){selected.push(e.target.value);render()}}
 $('table').onclick=e=>{
  const {focus,remove}=e.target.dataset
  if(focus)choose(focus)
  if(remove&&selected.length>1){selected=selected.filter(k=>k!==remove);render()}
 }
 function render(){
  const k=selected[0],r=ids.get(k),n=r.review
  history.replaceState(null,'',path(selected.join(','))+location.hash)
  $('pick').value=k
  const first=r.history.find(x=>x[1]===r.stage)
  const explanation= r.stage===1 ? tr('This snapshot records a proposal. A proposal alone does not establish a deployed option.','В срезе отмечено предложение. Само предложение не подтверждает доступность функции.') : tr('A test deployment is recorded. Confirm the network environment before citing it as production support.','Зафиксировано тестовое внедрение. Для вывода о доступности в основной сети требуется подтверждение среды.')
  $('focus').innerHTML='<small>QUANTUM PASSPORT 3.0　/　'+k+'</small><h2>'+esc(r.network)+'</h2><strong style="color:'+color(r)+'">'+stage(r)+'</strong><p>'+labels[20]+' · '+d.date+'</p>'+
   '<p>'+r.sources.map((u,i)=>link(u,labels[9]+' '+(i+1)+' ↗')).join('　')+'</p>'+
   (!n&&r.stage?'<p>'+labels[15]+' · '+esc(first[0])+' · '+r.sources.length+' '+labels[9]+'<br>'+explanation+'</p>':'')+
   (n?'<p lang="'+(ru?'ru':'en')+'">'+esc(n[ru?'ru':'en'])+' '+link(n.url,n.section+' ↗')+'</p>':'')+
   (r.scope?'<p lang="en" dir="ltr">'+esc(r.scope)+' '+(r.extra?link(r.extra,labels[9]+' ↗'):'')+'</p>':'')+
   '<details><summary>'+labels[10]+'</summary>'+r.history.map(([v,s])=>esc(v)+' · '+stage({stage:s})).join('<br>')+'</details>'+
   link(review(k),labels[13]+' ↗')+'　'+link('/authority/'+(['tr','es','de','ru'].includes(lang)?lang:'en')+'/'+k.toLowerCase()+'.html','Passport ↗')+
   '<p>'+labels[21]+'</p>'
  $('snippet').value='<aside lang="'+lang+'" dir="'+document.documentElement.dir+'" style="max-width:360px;background:#0b1525;color:#eff8ff;padding:18px;border-radius:16px;font:16px/1.6 system-ui"><strong>'+esc(r.network)+' · '+k+'</strong><br>'+labels[3]+' · '+stage(r)+'<br>'+labels[20]+' · '+d.date+'<br><a style="color:#7fe6db" href="'+esc(r.sources[0])+'">'+labels[9]+' ↗</a><br><a style="color:#7fe6db" href="https://lattivane.com/expansion/'+path(k)+'">Powered by LATTIVANE</a><br><small>'+labels[21]+'</small></aside>'
  $('copy').textContent=labels[12]
  $('add').innerHTML='<option value="">＋ '+labels[11]+' '+selected.length+'/5</option>'+choices(rows.filter(r=>!selected.includes(r.ticker)))
  $('add').disabled=selected.length===5
  $('table').innerHTML='<table>'+selected.map(i=>{const a=ids.get(i);return '<tr><td><button data-focus="'+i+'">'+i+'</button></td><td>'+stage(a)+'</td><td>'+link(a.sources[0],labels[9]+' ↗')+'</td><td>'+(selected.length>1?'<button aria-label="− '+i+'" data-remove="'+i+'">×</button>':'')+'</td></tr>'}).join('')+'</table>'
  draw()
 }
 $('copy').onclick=async()=>{const box=$('snippet');box.select();try{await navigator.clipboard.writeText(box.value);$('copy').textContent=labels[22]}catch{box.focus();box.select()}}
 function filter(){
  const q=$('query').value.toLowerCase(),s=$('group').value
  const result=rows.filter(r=>(s==='*'||s===String(r.stage??0))&&[r.ticker,r.network,...r.sources].join(' ').toLowerCase().includes(q))
  $('total').textContent=result.length+' / '+rows.length
  $('list').innerHTML=result.map(r=>'<p>'+link(path(r.ticker),r.network+' · '+r.ticker)+'　'+stage(r)+'</p>').join('')
  if($('download').href)URL.revokeObjectURL($('download').href)
  $('download').href=URL.createObjectURL(new Blob(['ticker,stage,source\r\n'+result.map(r=>[r.ticker,r.stage,'"'+r.sources[0].replaceAll('"','""')+'"'].join(',')).join('\r\n')],{type:'text/csv'}))
 }
 $('query').oninput=$('group').onchange=filter
 $('role').onchange=()=>{
  const i=$('role').selectedIndex
  $('guidance').textContent=d.roles[ru?'ru':'en'][i]
  $('group').value=['*','0','3','2'][i];filter()
 }
 $('role').onchange()
 render()
 if(location.hash)$(location.hash.slice(1))?.scrollIntoView()
 try{
  const visits=Number(localStorage.getItem('lv-atlas-loads')||0)+1
  localStorage.setItem('lv-atlas-loads',String(visits))
  $('local').textContent=visits
  $('reset').onclick=()=>{localStorage.removeItem('lv-atlas-loads');$('local').textContent='0'}
 }catch{$('local').textContent='—'}
 try{
  const res=await fetch('https://api.github.com/repos/Lattivane/quantum-intelligence',{credentials:'omit',referrerPolicy:'no-referrer'})
  const repo=await res.json()
  if(res.ok&&Number.isInteger(repo.stargazers_count)&&Number.isInteger(repo.forks_count))$('public').textContent='★ '+repo.stargazers_count+' · Forks '+repo.forks_count
 }catch{}
}
run().catch(e=>{console.error(e);$('focus').textContent='Atlas unavailable · JSON ↓'})

const $=id=>document.getElementById(id), lang=document.documentElement.lang
const t=(a,b)=>lang==='ru'?b:a
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const link=(url,title)=>'<a href="'+esc(url)+'">'+esc(title)+'</a>'
const get=async path=>{const r=await fetch(path);if(!r.ok)throw Error(path);return r.json()}
Promise.all([get('v1.json'),get('changes.json')]).then(([d,log])=>{
 const rows=d.networks, labels=d.labels[lang], ids=new Map(rows.map(r=>[r.ticker,r]))
 const stage=x=>labels[x==null?2:13+x], date=d.snapshot.reviewed
 const passport=k=>'/authority/'+lang+'/'+k.toLowerCase()+'.html'
 const review=k=>'/review-lab/index.html?lang='+lang+'&network='+k
 const status=r=>r.check.status==='excerpt'?t('Excerpt retrieved','Получен фрагмент'):t('Unconfirmed','Нет подтверждения')
 let selected=[...new Set((new URLSearchParams(location.search).get('net')||'BTC,ETH,ALGO').toUpperCase().split(',').filter(k=>ids.has(k)))].slice(0,5)
 if(!selected.length)selected=['BTC']
 const colors=['#8495ae','#a7b5cf','#8dc1ff','#bb9bff','#4cedce','#f7cd7a']
 const color=r=>colors[r.stage==null?0:r.stage+1]
 const options=rs=>rs.map(r=>'<option value="'+r.ticker+'">'+esc(r.network)+' · '+r.ticker+'</option>').join('')
 const choose=k=>{selected=[k,...selected.filter(x=>x!==k)].slice(0,5);render()}
 function checkMarkup(r){
  return link(r.check.url,status(r)+' ↗')+' · '+r.check.checked
 }
 function stamp(r){
  return '<span data-check="'+r.ticker+'">'+checkMarkup(r)+'</span>'
 }
 function render(){
  const url='?net='+selected.join(',')
  history.replaceState(null,'',url+location.hash)
  $('language').href=t('ru','en')+'.html'+url+location.hash
  const k=selected[0],r=ids.get(k),n=r.review
  $('focus').innerHTML='<small>QUANTUM PASSPORT 2.0</small><h2>'+esc(r.network)+'</h2><select aria-label="'+labels[0]+'" id="pick">'+options(rows)+'</select><p style="color:'+color(r)+'">'+stage(r.stage)+' · '+date+'</p>'+
   (n?'<p>'+esc(n[lang])+'</p>'+link(n.url,n.section+' ↗'):'')+
   '<p>'+stamp(r)+'</p><details><summary>'+labels[6]+'</summary>'+r.history.map(([v,s])=>esc(v)+' — '+stage(s)).join('<br>')+'</details>'+
   link(passport(k),'Quantum Passport ↗')+link(review(k),t('Review source','Проверить источник'))+
   '<details id="live"><summary>'+t('Updating card · iframe','Обновляемая карточка · iframe')+'</summary><p>'+t('Checks source dates on each load. The assessment stays dated. If frames are blocked, use the static HTML below.','При открытии сверяет даты проверки источников. Оценка остаётся привязана к дате среза. Если сайт блокирует iframe, используйте статический HTML ниже.')+'</p><textarea readonly aria-label="iframe" rows="4"></textarea><button>'+t('Copy','Копировать')+'</button>　'+link('card.html?lang='+lang+'&net='+k,t('Preview ↗','Предпросмотр ↗'))+'</details>'+
   '<details id="widget" ><summary>'+labels[11]+' · HTML</summary><p>'+t('Static copy. Refresh the code after updates.','Статическая копия. После обновления скопируйте код заново.')+'</p><textarea readonly aria-label="HTML" rows="5"></textarea><button>'+t('Copy','Копировать')+'</button></details><small>'+labels[8]+'</small>'
  $('pick').value=k
  $('pick').onchange=e=>choose(e.target.value)
  const w=$('widget'),box=w.querySelector('textarea'),btn=w.querySelector('button')
  const live=$('live'),snippet=live.querySelector('textarea'),copy=live.querySelector('button')
  const base='https://lattivane.com/observatory/'
  snippet.value='<iframe title="LATTIVANE · '+k+'" src="'+base+'card.html?lang='+lang+'&amp;net='+k+'" width="100%" height="350" loading="lazy" referrerpolicy="no-referrer" style="border:0;max-width:400px"></iframe>\n<a href="'+base+lang+'.html?net='+k+'">LATTIVANE · '+k+' ↗</a>'
  copy.onclick=async()=>{snippet.select();try{await navigator.clipboard.writeText(snippet.value);copy.textContent=t('Copied','Скопировано')}catch{copy.textContent=t('Copy selection manually','Скопируйте выделенный код')}}
  btn.disabled=true
  w.ontoggle=async()=>{if(!w.open||box.value)return
   try{const res=await fetch(lang+'-'+k+'.html'),html=await res.text()
    if(!res.ok||!html.includes('<aside '))throw Error()
    box.value=html.slice(html.indexOf('<aside '));btn.disabled=false
   }catch{box.placeholder=t('Reopen to retry','Откройте снова для повтора')}}
  btn.onclick=async()=>{box.select();try{await navigator.clipboard.writeText(box.value);btn.textContent=t('Copied','Скопировано')}catch{btn.textContent=t('Copy selection manually','Скопируйте выделенный код')}}
  $('controls').innerHTML='<h2>'+t('Compare','Сравнение')+' · '+selected.length+'/5</h2><select id="add" aria-label="'+t('Add','Добавить')+'" '+(selected.length===5?'disabled':'')+'><option value="">＋ '+t('Add a network','Добавить сеть')+'</option>'+options(rows.filter(x=>!selected.includes(x.ticker)))+'</select>'+link(url+'#compare',t('Permalink','Ссылка на сравнение'))
  $('add').onchange=e=>{if(e.target.value){selected.push(e.target.value);render()}}
  $('table').innerHTML='<table><thead><tr>'+[labels[0],labels[1]+' · '+date,labels[5],t('Link check','Проверка ссылки'),''].map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+selected.map(i=>{
   const a=ids.get(i)
   return '<tr><td><button data-show="'+i+'">'+i+'</button></td><td>'+stage(a.stage)+'</td><td>'+link(passport(i),a.sources.length+' ↗')+'</td><td>'+stamp(a)+'</td><td>'+(selected.length>1?'<button data-drop="'+i+'" aria-label="'+t('Remove ','Убрать ')+i+'">×</button>':'')+'</td></tr>'
  }).join('')+'</tbody></table>'
  draw()
 }
 $('table').onclick=e=>{const {show,drop}=e.target.dataset;if(show)choose(show);if(drop){selected=selected.filter(k=>k!==drop);render()}}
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
 $('legend').innerHTML=[...new Set(sorted.map(r=>r.stage))].map(s=>'<span style="color:'+color({stage:s})+'">● '+stage(s)+' · '+rows.filter(r=>r.stage===s).length+'</span>').join('')+'<p>'+t('Drag to rotate. Select a dot to put it first, replacing the last if full. Positions group stages, not locations.','Вращайте сферу. Нажмите на точку, чтобы поставить сеть первой. Если мест нет, она заменит последнюю. Точки сгруппированы по этапам, без географии.')+'</p>'
 const library=new Map()
 for(const r of rows)for(const u of r.sources){if(!library.has(u))library.set(u,[]);library.get(u).push(r)}
 const report='https://nvlpubs.nist.gov/nistpubs/ir/2025/NIST.IR.8545.pdf'
 const events=[['2016','NIST',t('Call for submissions','Приём предложений'),report],['2022','NIST',t('First candidates selected for standardization','Выбраны первые кандидаты для стандартизации'),report],['2024-08','NIST','FIPS 203 · 204 · 205','https://csrc.nist.gov/projects/post-quantum-cryptography'],...d.news.map(a=>[a[0],a[1],a[t(3,4)],a[5]])]
 for(const [,name,title,u] of events)if(!library.has(u))library.set(u,[{network:name+' '+title,ticker:name}])
 $('events').innerHTML=events.map(([day,name,title,u])=>'<div><small>'+day+'</small>　'+link(u,name+' ↗')+'　'+esc(title)+'</div>').join('')
 $('query').oninput=()=>{
  const q=$('query').value.trim().toLowerCase()
  const matches=[...library].filter(([u,a])=>(u+' '+a.map(r=>r.network+' '+r.ticker).join(' ')).toLowerCase().includes(q))
  $('count').textContent=matches.length+' / '+library.size+t(' unique URLs. Inclusion does not imply verification.',' уникальных ссылок. В списке есть непроверенные материалы.')
  $('results').innerHTML=matches.map(([u,a])=>'<div>'+esc(a.map(r=>r.ticker).join(', '))+'　'+link(u,decodeURI(u).replace('https://','')+' ↗')+'</div>').join('')
 }
 $('query').oninput()
 $('log').innerHTML=log.map(a=>'<div>'+a.date+'　'+esc(a[lang])+'</div>').join('')
 $('open').innerHTML=rows.filter(r=>r.stage==null).map(r=>link(review(r.ticker),r.ticker+' ↗')).join('')
 render()
 sourceLog.refresh(d).then(ok=>{
  document.querySelectorAll('[data-check]').forEach(node=>{node.innerHTML=checkMarkup(ids.get(node.dataset.check))})
  $('sync').textContent=ok?t('Source checks synced with GitHub. Stages reflect the dated snapshot.','Проверки источников сверены с GitHub. Оценки приведены на дату среза.'):t('Site snapshot. GitHub refresh unavailable.','Показан срез сайта. Обновление из GitHub недоступно.')
 })
 if(location.hash)$(location.hash.slice(1))?.scrollIntoView()
}).catch(err=>{$('focus').textContent=t('Reload to retry','Перезагрузите страницу');console.error(err)})

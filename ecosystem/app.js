'use strict'
const $=id=>document.getElementById(id)
const lang=document.documentElement.lang,ru=lang==='ru',t=(a,b)=>ru?b:a
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const link=(url,label)=>'<a href="'+esc(url)+'">'+esc(label)+'</a>'
const levels=t(['No initiative documented','Proposal','Testing','Mainnet option','Mainnet default'],['Нет сведений','Предложение','Испытания','Опция основной сети','По умолчанию'])
const label=r=>r.candidate?t('Registry candidate','Кандидат реестра'):levels[r.stage]??t('Unclassified','Нет оценки')
const storeKey='lv-watch-v1'
function read(key){
 try{return JSON.parse(localStorage.getItem(key))}catch{return null}
}
async function start(){
 const response=await fetch('catalog.json',{cache:'no-cache'})
 if(!response.ok)throw Error('catalog')
 const data=await response.json(),rows=data.records,db=LV.index(rows)
 const indexed=rows.filter(r=>!r.candidate),saved=read(storeKey)
 let seen=new Map(),active=db.get(new URLSearchParams(location.search).get('id'))||db.get('btc'),online=false,busy=false,token=0
 if(Array.isArray(saved))for(const pair of saved)if(Array.isArray(pair)&&db.has(pair[0])&&pair[1]&&typeof pair[1]==='object')seen.set(pair[0],pair[1])
 const group=$('group'),sort=$('sort'),query=$('query')
 function save(){
  try{localStorage.setItem(storeKey,JSON.stringify([...seen]))}
  catch{$('storage').textContent=t('Storage unavailable. Changes last for this page only.','Хранилище недоступно. Изменения действуют только на этой странице.')}
 }
 const groups=[['all',t('All records','Все записи'),()=>true],['watch',t('Watchlist','Мой список'),r=>seen.has(r.slug)],['indexed',t('Indexed','В индексе'),r=>!r.candidate],['ranked',t('Ranked','С оценкой'),r=>r.rank!=null],...([4,3,2,1].map(n=>['s'+n,levels[n],r=>r.stage===n])),['open',t('Unclassified','Нет оценки'),r=>!r.candidate&&r.stage===null],['registry',t('Registry','Реестр'),r=>r.candidate]]
 group.innerHTML=groups.map(([v,n])=>'<option value="'+v+'">'+n+'</option>').join('')
 $('key').innerHTML=rows.map(r=>'<option value="'+r.slug+'">'+esc(r.name)+' · '+r.id+'</option>').join('')
 const star=r=>'<button data-star="'+r.slug+'" aria-label="'+t('Watch ','Следить за ')+esc(r.name)+'" aria-pressed="'+seen.has(r.slug)+'">'+(seen.has(r.slug)?'★':'☆')+'</button>'
 function stars(){
  $('size').textContent=seen.size
  $('stars').innerHTML=[...seen.keys()].map(id=>'<button data-pick="'+id+'">'+esc(db.get(id).name)+' ↗</button>').join('')||t('Select ☆ next to a record.','Выберите ☆ рядом с записью.')
  const labels={stage:t('Stage','Этап'),review:t('Editorial note','Вывод по документу'),source:t('Source or availability','Источник или доступность'),checked:t('New check','Повторная проверка')}
  const alerts=[]
  for(const [k,old] of seen){
   const r=db.get(k),changes=LV.changes(r,old,online)
   if(changes.length)alerts.push('<p><button data-pick="'+k+'">'+esc(r.name)+'</button> '+changes.map(x=>labels[x]+(x==='stage'?' · '+esc(label(old))+' → '+label(r):x==='checked'?' · '+esc(old.date)+' → '+r.check.checked:'')).join(' / ')+'</p>')
  }
  $('alerts').innerHTML=alerts.join('')
  $('ack').hidden=!alerts.length
 }
 function snapshot(r){
  const s=LV.stamp(r),old=seen.get(r.slug)
  if(old&&(!online||s.date<old.date)&&!r.candidate&&s.date<=old.date)Object.assign(s,{date:old.date,status:old.status,url:old.url})
  return s
 }
 function add(keys){
  let count=0
  for(const k of keys)if(db.has(k)&&!seen.has(k)){seen.set(k,snapshot(db.get(k)));count++}
  $('storage').textContent=t('Added · ','Добавлено · ')+count
  save();render()
 }
 $('sample').onclick=()=>add(['btc','eth','sol','xrp','algo','sui'])
 $('import').onclick=()=>{const a=read('lv8-stars');add(Array.isArray(a)?a:[])}
 $('ack').onclick=()=>{for(const k of seen.keys())seen.set(k,snapshot(db.get(k)));save();stars()}
 function download(id,body,mime){
  const a=$(id)
  if(a.href)URL.revokeObjectURL(a.href)
  a.href=URL.createObjectURL(new Blob([body],{type:mime}))
 }
 function table(){
  const q=query.value.trim().toLowerCase(),selected=groups.find(g=>g[0]===group.value)
  const list=rows.filter(r=>selected[2](r)&&[r.id,r.name,r.symbol,r.chain].join(' ').toLowerCase().includes(q))
  list.sort((a,b)=>(sort.value==='rank'?(a.rank??999)-(b.rank??999):sort.value==='sources'?b.sources.length-a.sources.length:0)||a.name.localeCompare(b.name))
  $('total').textContent=list.length+' / '+rows.length
  $('list').innerHTML=list.map(r=>'<div class="row"><button data-pick="'+r.slug+'" aria-current="'+(active===r)+'">'+(r.rank?'#'+r.rank+'　':'')+esc(r.name)+' · '+esc(r.symbol)+'<small>'+label(r)+' · '+r.id+'</small></button>'+star(r)+'</div>').join('')||t('No matches','Нет совпадений')
  $('chart').innerHTML=groups.slice(4).map(([k,name,test])=>{
   const n=rows.filter(test).length
   return '<button data-group="'+k+'" aria-current="'+(group.value===k)+'">'+name+'<b>'+n+'</b><i style="width:'+100*n/rows.length+'%"></i></button>'
  }).join('')
  download('csv',LV.csv(list),'text/csv;charset=utf-8')
  download('json',JSON.stringify({schema:1,snapshot:data.snapshot,records:list},null,2),'application/json')
 }
 let registry=new Map()
 fetch('/outreach/checks.json').then(res=>res.json()).then(list=>{
  registry=new Map(list.map(row=>[row[0],row]))
  if(active.candidate)render()
 }).catch(()=>{})
 function evidence(r){
  const check=registry.get(r.chain)
  const stageDates=r.history.filter(x=>x.tracked&&x.stage===r.stage)
  const detail=r.candidate?(check?esc(check[2])+' · '+esc(check[3])+' · '+esc((check[1]||'').slice(0,10)):'—'):
    t('First appearance of this stage in the archive','Первое появление этапа в архиве')+' · '+esc(stageDates[0]?.release||'—')
  return '<p>'+detail+'</p>'+link('/outreach/'+lang+'.html?chain='+encodeURIComponent(r.chain||'')+(r.candidate?'#registry':''),r.candidate?t('Latest registry check','Последняя сверка реестра'):t('How to read this record','Как читать данные'))
 }
 function profile(){
  const r=active,n=r.editorial,c=r.check
  const kind={direct:t('Explicit mainnet statement','Прямое упоминание основной сети'),partial:t('Additional source needed','Нужен второй источник'),scope:t('Different scope','Другая область применения'),test:t('Test environment','Тестовая среда'),proposal:t('Proposal','Предложение')}
  $('passport').innerHTML='<small>QUANTUM PASSPORT 5.0　/　'+r.id+'</small><h2>'+esc(r.name)+'</h2>'+star(r)+'　'+label(r)+' · '+r.date+
   (r.candidate?'<p>'+esc(r.chain)+' · '+t('Registry identity only. No adoption assessment or rank.','Подтверждена только запись реестра. Нет оценки внедрения и места в рейтинге.')+'</p>':
   '<p>'+t('Selected reference','Выбранный источник')+' · '+link(c.url,c.checked+' ↗')+' · '+(c.status==='excerpt'?t('Excerpt retrieved','Получен фрагмент'):t('Retrieval unconfirmed','Загрузка не подтверждена'))+'</p>'+
   (n?'<strong>'+esc(kind[n.kind]||n.kind)+'</strong><p>'+esc(n[lang])+' '+link(n.url,n.reviewed+' ↗')+'</p>':'<p>'+t('Source retrieval does not validate the stage.','Загрузка документа не подтверждает этап внедрения.')+'</p>')+
   (r.scope?'<p lang="en">'+esc(r.scope)+'</p>':'')+
   '<details><summary>'+t('Stage history','История оценок')+'</summary>'+r.history.filter(x=>x.tracked).map(x=>esc(x.release)+' · '+label(x)).join('<br>')+'</details>'+
   link('/review-lab/index.html?lang='+lang+'&network='+r.symbol,t('Review source','Проверить источник')))+
   evidence(r)+'<details><summary>'+t('References','Ссылки')+' · '+r.sources.length+'</summary>'+r.sources.map(u=>link(u,u)).join('<br>')+'</details>'+
   link('/authority/'+lang+'/'+r.slug+'.html','PDF / JSON ↗')+link('?id='+r.slug+'#terminal',t('Permalink','Ссылка'))+link('#play','API ↓')
 }
 function render(){
  const target=document.activeElement
  const area=target?.closest('#list,#passport,#stars,#chart')
  const prop=['star','pick','group'].find(k=>target?.dataset?.[k])
  const value=prop&&target.dataset[prop]
  const expanded=[...$('passport').querySelectorAll('details')].map(x=>x.open)
  stars();table();profile()
  $('passport').querySelectorAll('details').forEach((x,i)=>x.open=!!expanded[i])
  if(area&&value){
   const next=[...area.querySelectorAll('button')].find(x=>x.dataset[prop]===value)
   ;(next||group).focus({preventScroll:true})
  }
 }
 function endpoint(){
  token++
  const r=db.get($('key').value)
  $('mode').options[1].disabled=r.candidate
  if(r.candidate)$('mode').selectedIndex=0
  const path=$('mode').selectedIndex?'/growth/v1/'+r.symbol+'.json':'/authority/files/'+r.slug+'.json'
  $('endpoint').href=path
  $('endpoint').textContent='https://lattivane.com'+path
  $('code').textContent="const response = await fetch('"+$('endpoint').textContent+"')\nif (!response.ok) throw Error(response.status)\nconsole.log(await response.json())"
  $('response').textContent=t('Press GET to load the published JSON.','Нажмите GET, чтобы загрузить опубликованный JSON.')
 }
 $('key').onchange=$('mode').onchange=endpoint
 $('run').onclick=async()=>{
  const seq=++token
  $('response').textContent='…'
  try{
   const res=await fetch($('endpoint').href)
   if(!res.ok)throw Error(res.status)
   const doc=await res.json()
   if(seq===token)$('response').textContent=JSON.stringify(doc,null,2)
  }catch{if(seq===token)$('response').textContent=t('Request failed. Retry GET.','Не удалось загрузить. Повторите GET.')}
 }
 function select(r){
  active=r
  $('key').value=r.slug;endpoint()
  $('lang').href=t('ru','en')+'.html?id='+r.slug
  profile();table()
 }
 document.addEventListener('click',e=>{
  const btn=e.target.closest('button')
  if(!btn)return
  const {star,pick,group:g}=btn.dataset
  if(star){
   if(seen.has(star))seen.delete(star);else seen.set(star,snapshot(db.get(star)))
   save();render()
  }
  if(pick){
   select(db.get(pick))
   $('passport').querySelector('button').focus({preventScroll:true})
   history.replaceState(null,'','?id='+pick+'#terminal')
   $('passport').scrollIntoView({block:'nearest'})
  }
  if(g){group.value=group.value===g?'all':g;query.value='';table()}
 })
 query.oninput=group.onchange=sort.onchange=()=>{table();$('list').scrollTop=0}
 async function refresh(){
  if(busy)return
  busy=true;$('refresh').disabled=true
  $('state').textContent=t('Checking GitHub…','Сверяем с GitHub…')
  online=await sourceLog.refresh({snapshot:{reviewed:data.snapshot},networks:indexed})
  $('state').textContent=online?t('Source checks synced. Stage dates remain separate.','Проверки источников сверены. Даты самих оценок указаны отдельно.'):t('GitHub unavailable. Showing last loaded checks.','GitHub недоступен. Показаны последние загруженные данные.')
  $('refresh').disabled=false;busy=false;render()
 }
 $('refresh').onclick=refresh
 select(active);stars();refresh()
 if(location.hash)$(location.hash.slice(1))?.scrollIntoView()
}
start().catch(e=>{$('state').textContent=t('Unable to load directory. Reload the page.','Каталог не загрузился. Обновите страницу.');console.error(e)})

'use strict'
const $=id=>document.getElementById(id),lang=document.documentElement.lang,ru=lang==='ru',t=(a,b)=>ru?b:a
const key='lv-follow-1',countKey=key+'-usage',root='https://lattivane.com'
function read(k){try{return JSON.parse(localStorage.getItem(k))||{}}catch{return {}}}
const stats=read(countKey)
function track(action){
 if(navigator.doNotTrack==='1'||navigator.globalPrivacyControl)return
 if(action==='opens'&&stats.day!==new Date().toISOString().slice(0,10)){stats.day=new Date().toISOString().slice(0,10);stats.days=(stats.days||0)+1}
 stats[action]=(stats[action]||0)+1
 try{localStorage.setItem(countKey,JSON.stringify(stats))}catch{return}
 $('stats').textContent=t('Opens / active days / saves / API calls','Открытия / активные дни / сохранения / запросы API')+' · '+[stats.opens,stats.days,stats.saves,stats.api].map(n=>n||0).join(' / ')
}
function download(id,lines){
 const a=$(id)
 if(a.href)URL.revokeObjectURL(a.href)
 a.href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}))
}
async function get(path){
 const r=await fetch(path,{cache:'no-store',signal:AbortSignal.timeout(12000)})
 if(!r.ok)throw Error()
 return r
}
async function init(){
 const data=await (await get('/growth/v1/index.json')).json()
 const records=new Map(data.records.map(r=>[r.ticker,r]))
 let saved=read(key)
 const incoming=new URLSearchParams(location.hash.slice(1)).get('list')
 const chosen=new Set((incoming!==null?incoming.split(','):Array.isArray(saved.list)?saved.list:['BTC','ETH']).filter(k=>records.has(k)).slice(0,20))
 const stage=n=>[t('Unclassified','Нет классификации'),t('Proposal','Предложение'),t('Test deployment','Тестовое внедрение'),t('Mainnet option','Опция в основной сети'),t('Mainnet default','По умолчанию в основной сети')][n||0]
 const snapshot=r=>({stage:r.stage,sources:r.sources.slice().sort(),note:r.editorial?.en||''})
 const passport=k=>root+'/expansion/'+lang+'.html?net='+encodeURIComponent(k)
 const link=()=>location.origin+location.pathname+'#list='+[...chosen].join(',')
 function render(){
  const lines=['LATTIVANE · '+data.snapshot],team=[...lines,$('role').value]
  const question=[t('Which custody products support this?','Какие продукты кастодиана это поддерживают?'),t('Which deposit and withdrawal flows are documented?','Какие способы ввода и вывода документированы?'),t('Can the documented behavior be reproduced?','Воспроизводится ли описанное поведение?')][$('role').selectedIndex]
  let changes=0,sourced=0
  $('rows').replaceChildren()
  for(const k of chosen){
   const r=records.get(k),old=saved.baseline?.[k],now=snapshot(r)
   const row=document.createElement('article'),box=document.createElement('div'),a=document.createElement('a'),span=document.createElement('span'),del=document.createElement('button')
   a.href=passport(k);a.textContent=r.network+' · '+k+' ↗'
   span.textContent=stage(r.stage)+' · '+t('Sources','Источники')+' '+r.sources.length
   if(r.sources.length)sourced++
   box.append(a,span)
   if(old&&JSON.stringify(old)!==JSON.stringify(now)){
    changes++
    const alert=document.createElement('strong')
    alert.textContent=old.stage!==r.stage?stage(old.stage)+' → '+stage(r.stage):t('Sources or note changed','Изменены источники или заметка')
    box.append(alert)
   }
   del.textContent=t('Remove','Убрать');del.onclick=()=>{chosen.delete(k);render()}
   row.append(box,del);$('rows').append(row)
   const item=[a.textContent,span.textContent,a.href,...r.sources,'']
   lines.push(...item);team.push(...item,question,'')
  }
  $('status').textContent=data.snapshot+' · '+chosen.size+'/20 · '+t('Changes','Изменения')+' '+changes
  $('summary').textContent=t('With sources','С источниками')+' '+sourced+'/'+chosen.size+' · '+question
  $('lang').href=(ru?'en':'ru')+'.html#list='+[...chosen].join(',')
  $('add').disabled=chosen.size>=20||chosen.has($('pick').value)
  $('share').disabled=$('pilot').hidden=$('report').hidden=!chosen.size
  $('message').textContent=''
  download('report',lines);download('pilot',team)
 }
 for(const [k,r] of records)$('pick').add(new Option(k+' · '+r.network,k))
 $('pick').value=[...records.keys()].find(k=>!chosen.has(k)&&k==='SOL')||'BTC'
 function select(){
  const k=$('pick').value
  $('url').textContent='/growth/v1/'+k+'.json'
  $('badge').src='/growth/badges/'+k+'.svg'
  $('md').value='[!['+k+' · LATTIVANE]('+root+$('badge').getAttribute('src')+')]('+passport(k)+')'
  $('result').textContent=''
  render()
 }
 $('pick').onchange=select
 $('run').onclick=async()=>{
  const path=$('url').textContent
  $('result').textContent='…'
  try{const r=await (await get(path)).json();if(path===$('url').textContent)$('result').textContent=JSON.stringify(r,null,2);track('api')}
  catch{if(path===$('url').textContent)$('result').textContent=t('Request failed','Ошибка запроса')}
 }
 $('role').onchange=render
 $('add').onclick=()=>{if(chosen.size<20)chosen.add($('pick').value);render()}
 $('save').onclick=()=>{
  const next={list:[...chosen],baseline:Object.fromEntries([...chosen].map(k=>[k,snapshot(records.get(k))]))}
  try{localStorage.setItem(key,JSON.stringify(next));saved=next;history.replaceState(null,'',location.pathname);render();track('saves');$('message').textContent=t('Saved','Сохранено')}
  catch{$('message').textContent=t('Storage unavailable','Хранилище недоступно')}
 }
 $('share').onclick=async()=>{try{await navigator.clipboard.writeText(link());$('message').textContent=t('Copied','Ссылка скопирована')}catch{$('message').textContent=link()}}
 $('clear').onclick=()=>{try{localStorage.removeItem(key);localStorage.removeItem(countKey);for(const k in stats)delete stats[k];$('stats').textContent='';saved={};chosen.clear();history.replaceState(null,'',location.pathname);render()}catch{$('message').textContent='Storage unavailable'}}
 select();track('opens')
}
init().catch(()=>{$('status').textContent=t('Data unavailable. Reload to retry.','Нет данных. Обновите страницу.');for(const id of ['save','share','run','clear','add'])$(id).disabled=true})
get(ru?'/ru-weekly.xml':'/weekly.xml').then(r=>r.text()).then(xml=>{$('weekly').textContent=new DOMParser().parseFromString(xml,'application/xml').querySelector('item title')?.textContent||''}).catch(()=>{})

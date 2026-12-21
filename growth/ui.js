'use strict'
const $=id=>document.getElementById(id)
const ru=document.documentElement.lang==='ru',lang=ru?'ru':'en',t=(a,b)=>ru?b:a
const base='https://lattivane.com/growth/'
const pick=$('pick')
const requested=new URLSearchParams(location.search).get('net')?.toUpperCase()
pick.value='BTC'
if([...pick.options].some(o=>o.value===requested))pick.value=requested
let request=0
async function demo(){
 const key=pick.value,token=++request
 history.replaceState(null,'','?net='+key+location.hash)
 $('other').href=t('ru','en')+'.html?net='+key
 const url='v1/'+key+'.json'
 $('api').href=url
 $('api').textContent=base+url
 $('badge').src='badges/'+key+'.svg'
 $('report').href='cards/'+key+'.svg'
 $('passport').href='/expansion/'+lang+'.html?net='+key
 $('markdown').value='[![LATTIVANE '+key+']('+base+'badges/'+key+'.svg)](https://lattivane.com/expansion/'+lang+'.html?net='+key+')'
 $('py').textContent="from lattivane_client import network\nrow = network('"+key+"')\nprint(row['snapshot'], row['stage'])"
 $('js').textContent="import {network} from './index.mjs'\nconst row = await network('"+key+"')\nconsole.log(row.snapshot, row.stage)"
 $('result').textContent='…'
 $('copy').textContent=t('Copy Markdown','Копировать Markdown')
 try{
  const res=await fetch(url)
  if(!res.ok)throw Error()
  const row=await res.json()
  if(row.ticker!==key)throw Error()
  if(token===request)$('result').textContent=JSON.stringify(row,null,2)
 }catch{if(token===request)$('result').textContent=t('Record unavailable. Try again.','Запись недоступна. Повторите запрос.')}
}
pick.onchange=demo
$('retry').onclick=demo
$('copy').onclick=async()=>{
 $('markdown').select()
 try{await navigator.clipboard.writeText($('markdown').value);$('copy').textContent=t('Copied','Скопировано')}catch{$('markdown').focus();$('markdown').select()}
}
demo()
async function metrics(){
 const key='lv-public-repo-1'
 let previous
 try{previous=JSON.parse(localStorage.getItem(key))}catch{}
 try{
  const res=await fetch('https://api.github.com/repos/Lattivane/quantum-intelligence',{credentials:'omit',referrerPolicy:'no-referrer'})
  const {stargazers_count:stars,forks_count:forks}=await res.json()
  if(!res.ok||![stars,forks].every(Number.isInteger))throw Error()
  const now=new Date().toISOString()
  const delta=n=>n>0?'+'+n:String(n)
  $('metrics').textContent='★ '+stars+' · Forks '+forks+' · '+now.slice(0,10)
  if(previous&&[previous.stars,previous.forks].every(Number.isInteger)){
   $('diff').textContent=t('Change since ','Изменение с ')+previous.date+' · ★ '+delta(stars-previous.stars)+' · Forks '+delta(forks-previous.forks)
  }
  $('save').disabled=false
  $('save').onclick=()=>{
   try{localStorage.setItem(key,JSON.stringify({date:now,stars,forks}));$('diff').textContent=t('Saved in this browser','Сохранено в этом браузере')+' · '+now}
   catch{$('diff').textContent=t('Storage unavailable','Хранилище недоступно')}
  }
  $('export').href=URL.createObjectURL(new Blob([JSON.stringify({observed:now,stars,forks,previous},null,2)],{type:'application/json'}))
  $('export').hidden=false
 }catch{$('metrics').textContent=t('GitHub counters unavailable','Показатели GitHub недоступны')}
}
metrics()

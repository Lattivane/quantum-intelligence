'use strict'
const $=id=>document.getElementById(id)
const lang=document.documentElement.lang,t=(a,b)=>lang==='ru'?b:a
const selected=new Set()
function brief(){
 const rows=[...selected].map(i=>JSON.parse($('net').options[i].value))
 $('add').disabled=rows.length>=10||selected.has($('net').selectedIndex)
 $('clear').disabled=!rows.length
 $('save').hidden=!rows.length
 $('pilot').textContent=rows.length?['LATTIVANE · '+$('role').selectedOptions[0].textContent+' · 2026-12-18',
 [t('Ask the custodian to confirm account eligibility and operational support.','Запросите у кастодиана подтверждение поддержки и условий подключения.'),t('Check deposits and withdrawals separately by wallet version.','Проверьте ввод и вывод отдельно для каждой версии кошелька.'),t('Record runtime, snapshot and reproducible discrepancies.','Зафиксируйте среду, дату среза и воспроизводимые расхождения.')][$('role').selectedIndex],
 ...rows.map(([name,stage,url])=>name+' — '+stage+'\n'+url),t('Documentation review only. No certification.','Обзор документации. Без сертификации.')].join('\n\n'):t('Select up to 10 networks.','Выберите до 10 сетей.')
 if($('save').href)URL.revokeObjectURL($('save').href)
 $('save').href=URL.createObjectURL(new Blob([$('pilot').textContent],{type:'text/plain;charset=utf-8'}))
}
$('add').onclick=()=>{selected.add($('net').selectedIndex);brief()}
$('clear').onclick=()=>{selected.clear();brief()}
$('net').onchange=$('role').onchange=brief
brief()
function usage(){
 try{
  const log=JSON.parse(localStorage.getItem('lv-page-days-v1')||'{}')
  $('views').textContent=Object.values(log).reduce((a,b)=>a+Number(b),0)+' · '+t('days with activity','дней с активностью')+' '+Object.keys(log).length
 }catch{$('views').textContent='—'}
}
$('reset').onclick=()=>{try{localStorage.removeItem('lv-page-days-v1')}catch{}usage()}
usage()
$('file').onchange=async e=>{
 const file=e.target.files[0]
 if(!file)return
 try{
  if(file.size>2e6)throw Error()
  const lines=(await file.text()).trim().split(/\r?\n/)
  const split=line=>line.split(/[,;\t]/).map(s=>s.trim().replace(/^"|"$/g,'').trim().toLowerCase())
  const head=split(lines.shift()),cols=[['date','дата'],['clicks','клики','переходы'],['impressions','показы']].map(names=>head.findIndex(h=>names.includes(h)))
  if(cols.includes(-1)||!lines.length)throw Error()
  let clicks=0,impressions=0
  const dates=new Set()
  for(const l of lines){
   const parts=split(l),[date,c,i]=cols.map(n=>parts[n])
   if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||new Date(date).toISOString().slice(0,10)!==date||dates.has(date)||!/^\d+$/.test(c)||!/^\d+$/.test(i)||!Number.isSafeInteger(+c)||!Number.isSafeInteger(+i))throw Error()
   clicks+=+c;impressions+=+i;dates.add(date)
  }
  $('search').textContent=dates.size+t(' days · clicks ',' дн. · клики ')+clicks+t(' · impressions ',' · показы ')+impressions+' · CTR '+(impressions?(clicks*100/impressions).toFixed(2)+'%':'—')
 }catch{$('search').textContent=t('Check the file format and duplicate dates.','Проверьте формат и повторяющиеся даты.')}
}

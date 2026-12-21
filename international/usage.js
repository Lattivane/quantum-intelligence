'use strict'
;(()=>{
 try{
  if(document.visibilityState==='prerender'||navigator.doNotTrack==='1'||navigator.globalPrivacyControl)return
  const key='lv-page-days-v1',day=new Date().toISOString().slice(0,10)
  const log=JSON.parse(localStorage.getItem(key)||'{}')
  log[day]=Number(log[day]||0)+1
  for(const date of Object.keys(log))if(Date.now()-Date.parse(date)>30*86400000)delete log[date]
  localStorage.setItem(key,JSON.stringify(log))
 }catch{}
})()

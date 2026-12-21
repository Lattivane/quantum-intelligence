'use strict'
const button=document.getElementById('verify')
if(button)button.onclick=async()=>{
 const output=document.getElementById('outcome')
 const ru=document.documentElement.lang==='ru'
 button.disabled=true
 output.textContent='…'
 try{
  const path=button.dataset.url
  if(!/^https:\/\/github\.com\/(cosmos\/chain-registry|ethereum-lists\/chains)\/blob\/master\//.test(path))throw Error()
  const res=await fetch(path.replace('github.com','raw.githubusercontent.com').replace('/blob/','/'),{referrerPolicy:'no-referrer',credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(9000)})
  if(!res.ok)throw Error()
  const doc=await res.json(),key=button.dataset.id
  const match=key.startsWith('eip155:')?('eip155:'+doc.chainId===key&&doc.nativeCurrency.symbol===button.dataset.symbol):(doc.chain_name===key&&doc.assets.some(x=>x.symbol===button.dataset.symbol))
  output.textContent=(match?(ru?'Совпадение':'Match'):(ru?'Нужна сверка':'Review needed'))+' · '+new Date().toISOString().slice(0,10)
 }catch{output.textContent=ru?'Нет ответа. Сохранённая запись не изменена.':'Unavailable. Saved record unchanged.'}
 finally{button.disabled=false}
}

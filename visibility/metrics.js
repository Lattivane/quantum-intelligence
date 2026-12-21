const button=document.getElementById('load'),out=document.getElementById('counts')
const ru=document.documentElement.lang==='ru'
button.onclick=async()=>{
 button.disabled=true
 out.textContent='…'
 try{
  const [repo,pilot,test]=await Promise.all(['','/issues/6','/issues/8'].map(async path=>{
   const r=await fetch('https://api.github.com/repos/Lattivane/quantum-intelligence'+path,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(10000)})
   if(!r.ok)throw Error()
   return r.json()
  }))
  const values=[repo.stargazers_count,repo.forks_count,pilot.comments,test.comments]
  if(!values.every(Number.isSafeInteger))throw Error()
  const labels=ru?['Звёзды','Форки','Комментарии к пилоту','Комментарии к тесту']:['Stars','Forks','Pilot comments','Test comments']
  out.textContent=labels.map((v,i)=>v+' '+values[i]).join(' · ')
 }catch{out.textContent=ru?'GitHub недоступен. Повторите позже.':'GitHub unavailable. Try again later.'}
 finally{button.disabled=false}
}

'use strict'
const el=id=>document.getElementById(id)
const ru=document.documentElement.lang==='ru',t=(en,r)=>ru?r:en
const get=async url=>{
 const res=await fetch(url,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(12000)})
 if(!res.ok)throw Error(res.status)
 return res.json()
}
const gh='https://api.github.com/repos/Lattivane/quantum-intelligence'
get(gh).then(x=>{
 if(![x.stargazers_count,x.forks_count].every(Number.isInteger))throw Error()
 el('stats').textContent='★ '+x.stargazers_count+' · Forks '+x.forks_count+' · '+new Date().toISOString().slice(0,10)
}).catch(()=>el('stats').textContent=t('GitHub unavailable','GitHub недоступен'))
const labels={same:t('Matches snapshot','Совпадает со срезом'),updated:t('File changed','Файл изменился'),review:t('Review ID','Проверить ID'),unavailable:t('Unavailable','Недоступно')}
async function candidates(){
 const [catalog,local]=await Promise.all([get('/ecosystem/catalog.json'),get('checks.json')])
 const rows=catalog.records.filter(r=>r.candidate)
 const checks=new Map(local.map(x=>[x[0],x]))
 function show(){
  const q=el('q').value.trim().toLowerCase(),list=el('records')
  list.replaceChildren()
  for(const r of rows){
   const [,sha,date,status]=checks.get(r.chain)
   if(![r.name,r.chain,r.symbol].join(' ').toLowerCase().includes(q)||el('filter').value&&el('filter').value!==status)continue
   const line=document.createElement('p'),a=document.createElement('a'),source=document.createElement('a')
   a.href='/ecosystem/'+document.documentElement.lang+'.html?id='+r.slug+'#terminal'
   a.textContent=r.name+' · '+r.chain
   source.href=r.sources[0];source.textContent=t('Registry ↗','Реестр ↗')
   line.append(a,document.createElement('br'),labels[status]+' · '+date+' · ',source)
   list.append(line)
  }
  el('count').textContent=list.childElementCount+' / '+rows.length
 }
 el('q').value=new URLSearchParams(location.search).get('chain')||''
 el('q').oninput=el('filter').onchange=show
 show()
 try{
  const fresh=await get('https://raw.githubusercontent.com/Lattivane/quantum-intelligence/main/outreach/checks.json')
  if(!Array.isArray(fresh)||fresh.length!==checks.size||new Set(fresh.map(x=>x[0])).size!==checks.size)throw Error()
  for(const x of fresh){
   const [id,sha,date,status]=x
   if(!checks.has(id)||!Object.hasOwn(labels,status)||!/^\d{4}-\d{2}-\d{2}$/.test(date)||new Date(date).toISOString().slice(0,10)!==date||Date.parse(date)>Date.now()+86400000||!(/^[a-f0-9]{40}$/.test(sha)||sha===null&&status==='unavailable')||status==='same'&&sha!==checks.get(id)[1])throw Error()
  }
  for(const x of fresh)if(x[2]>=checks.get(x[0])[2])checks.set(x[0],x)
  el('sync').textContent=t('Compared with GitHub','Сверено с GitHub')
  show()
 }catch{el('sync').textContent=t('Site snapshot only','Сохранённый срез сайта')}
}
candidates().catch(()=>el('sync').textContent=t('Unable to load records','Не удалось загрузить записи'))

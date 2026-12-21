const params=new URLSearchParams(location.search)
const lang=params.get('lang')==='ru'?'ru':'en'
document.documentElement.lang=lang
const t=(en,ru)=>lang==='ru'?ru:en
const el=id=>document.getElementById(id)
async function card(){
  const data=await (await fetch('v1.json')).json()
  const row=data.networks.find(r=>r.ticker===params.get('net')?.toUpperCase())
  if(!row)throw Error('Missing ticker')
  const labels=data.labels[lang]
  el('name').textContent=row.network
  el('id').textContent=row.ticker
  el('stage').textContent=labels[row.stage==null?2:13+row.stage]
  el('date').textContent=labels[9]+' · '+data.snapshot.reviewed
  el('passport').href='/authority/'+lang+'/'+row.ticker.toLowerCase()+'.html'
  function paint(){
    el('source').href=row.check.url
    el('source').textContent=t('Source','Источник')+' ↗ · '+row.check.checked
    el('check').textContent=row.check.status==='excerpt'?t('Excerpt retrieved','Получен фрагмент'):t('Retrieval unconfirmed','Загрузка не подтверждена')
  }
  paint()
  el('state').textContent=t('Checking GitHub…','Сверяем с GitHub…')
  const ok=await sourceLog.refresh(data)
  paint()
  el('state').textContent=ok?t('Checked against GitHub','Сверено с GitHub'):t('Site snapshot · refresh unavailable','Срез сайта · обновление недоступно')
}
card().catch(()=>{el('state').textContent=t('Record unavailable','Запись недоступна')})

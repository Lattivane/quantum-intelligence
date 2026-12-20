'use strict';
const $=id=>document.getElementById(id);
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const params=new URLSearchParams(location.search),ru=params.get('lang')==='ru',lang=ru?'ru':'en',t=(en,r)=>ru?r:en;
const repo='https://github.com/Lattivane/quantum-intelligence';
const remote='https://raw.githubusercontent.com/Lattivane/quantum-intelligence/main/review-lab/status.json';
const types={direct:t('Explicit mainnet statement','Прямое упоминание основной сети'),partial:t('Needs a second source','Нужен дополнительный источник'),scope:t('Different scope','Другая область применения'),test:t('Development network','Сеть разработки'),proposal:t('Proposal','Предложение')};
const names=[t('No initiative documented','Нет данных об инициативе'),types.proposal,t('Test deployment','Тестовое внедрение'),t('Mainnet option','Опция основной сети'),t('Mainnet default','По умолчанию в основной сети')];
const stage=r=>names[r.stage]??t('Unclassified','Нет оценки');
const stale=day=>Date.now()-Date.parse(day+'T00:00:00Z')>=30*86400000;
function validStatus(doc,base,snapshot){
 if(doc?.schema!==1||doc.snapshot!==snapshot||!Array.isArray(doc.records)||doc.records.length!==base.size)return false;
 const seen=new Set();
 for(const x of doc.records){
  const r=base.get(x?.ticker);
  if(!r||seen.has(x.ticker)||!r.sources.includes(x.url)||!x.url.startsWith('https://')||!['excerpt','unconfirmed'].includes(x.status))return false;
  const time=Date.parse(x.checked+'T00:00:00Z');
  if(!Number.isFinite(time)||new Date(time).toISOString().slice(0,10)!==x.checked||x.checked<snapshot||time>Date.now()+86400000)return false;
  seen.add(x.ticker);
 }
 return true;
}
async function read(path){
 const r=await fetch(path,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(9000)});
 if(!r.ok)throw Error('Missing document');
 return r.json();
}
async function load(){
 const [feed,notes,local]=await Promise.all([read('../plus/feed.json'),read('notes.json'),read('status.json')]);
 const base=new Map(feed.records.filter(x=>!x.candidate).map(r=>[r.ticker,r]));
 const date=feed.snapshot.reviewed;
 if(!validStatus(local,base,date))throw Error('Inconsistent snapshot');
 const byKey=new Map(notes.map(n=>[n.ticker,n]));
 const audit=new Map(local.records.map(x=>[x.ticker,x]));
 let current;
 document.documentElement.lang=lang;
 document.title=t('Check a claim','Проверить источник')+' · LATTIVANE';
 $('catalog').href='../authority/'+lang+'/index.html';
 $('language').textContent=ru?'EN':'RU';
 $('app').innerHTML='<div class="intro"><small>LATTIVANE　/　REVIEW LAB</small><h1>'+t('What does the source prove?','Что подтверждает источник?')+'</h1><p>'+t('Choose a network, open the document and check one claim. You can try it without an account.','Выберите сеть, откройте документ и проверьте один вывод. Начать можно без регистрации.')+'</p><div class="line"><button class="cta" id="start">'+t('Try the Telos example','Пример с Telos')+'</button><button id="mainnet">'+t('Review all six mainnet entries','Проверить 6 записей основной сети')+'</button><a href="#monitor">'+t('Source log','Журнал источников')+' ↓</a></div></div><section id="detail"></section>'+
 '<section id="monitor"><h2>'+t('Source log','Журнал источников')+'</h2><p>'+t('One selected reference per indexed network. Retrieving text does not validate the classification. The indicator turns amber after 30 days.','По одной выбранной ссылке для каждой сети исходной выборки. Загрузка текста не подтверждает оценку. Через 30 дней появится напоминание о повторной проверке.')+'</p><div class="grid" id="metrics"></div><p id="sync" aria-live="polite"></p><div class="line"><a id="export" href="status.json" download>JSON ↓</a><a href="notes.json">'+t('Editorial notes','Выводы по документам')+'</a><a href="'+repo+'/commits/main/review-lab/status.json">GitHub ↗</a></div></section>'+
 '<div class="line" id="filters"><input id="query" type="search" aria-label="'+t('Search','Поиск')+'" placeholder="BTC, Sui, Telos…"><select id="group" aria-label="'+t('Filter','Фильтр')+'">'+[['all',t('All indexed records','Вся выборка')],['six',t('Mainnet entries','Основная сеть')],['notes',t('With review notes','С разбором')],['open',t('Unclassified','Без оценки')],['retry',t('Retry needed','Повторить загрузку')],['due',t('Older than 30 days','От 30 дней')]].map(([v,n])=>'<option value="'+v+'">'+n+'</option>').join('')+'</select><output id="count"></output></div><div class="grid" id="cards"></div>';
 const accessible=x=>x.status==='excerpt'?t('Text retrieved','Текст получен'):t('Unconfirmed','Загрузка не подтверждена');
 function metrics(){
  const data=[...audit.values()],total=data.length;
  const ok=data.filter(x=>x.status==='excerpt').length;
  $('metrics').innerHTML=[[ok+' / '+total,t('Text retrieved','Получен текст')],[total-ok,t('Retry needed','Повторить загрузку')],[notes.length,t('Editorial notes','Разборы документов')]].map(([v,n])=>'<article><small>'+n+'</small><h2>'+v+'</h2></article>').join('');
  if(current)$('checked').textContent=accessible(audit.get(current))+' · '+audit.get(current).checked;
 }
 function list(){
  const q=$('query').value.toLowerCase().trim(),f=$('group').value;
  const set=[...base.values()].filter(r=>{
   const a=audit.get(r.ticker);
   return (r.network+' '+r.ticker+' '+r.passport_id).toLowerCase().includes(q)&&({all:true,six:r.stage>=3,notes:byKey.has(r.ticker),open:r.stage===null,retry:a.status!=='excerpt',due:stale(a.checked)})[f];
  });
  $('count').textContent=set.length+' / '+base.size;
  $('cards').innerHTML=set.map(r=>{
   const a=audit.get(r.ticker),n=byKey.get(r.ticker);
   return '<article><small>'+esc(r.ticker)+' · '+stage(r)+'</small><b>'+esc(r.network)+'</b><span class="pill '+(stale(a.checked)||a.status!=='excerpt'?'flag':'')+'">'+accessible(a)+' · '+a.checked+(stale(a.checked)?' ↻':'')+'</span><span>'+esc(n?types[n.kind]:t('Awaiting a note','Нет разбора'))+'</span><button data-key="'+esc(r.ticker)+'">'+t('Review','Проверить')+' '+esc(r.ticker)+'</button></article>'
  }).join('')||t('No matching records','Записей нет');
 }
 function show(key,scroll=false){
  const r=base.get(key),n=byKey.get(key),a=audit.get(key);
  current=key;
  const url=new URL(location.href);url.search='';url.hash='';url.searchParams.set('lang',lang);url.searchParams.set('network',key);
  history.replaceState(null,'',url.href+(!scroll&&location.hash==='#monitor'?'#monitor':''));
  $('language').href='?lang='+(ru?'en':'ru')+'&network='+encodeURIComponent(key);
  const primary=n?n.url:a.url;
  const source=(u,title)=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(u)+'">'+esc(title)+' ↗</a>';
  const quiz=n?'<p class="question">'+t('Does this document explicitly announce a mainnet signing option for user accounts?','В этом документе прямо объявлено о запуске способа подписи для пользователей основной сети?')+'</p><div class="line"><button id="yes">'+t('Yes','Да')+'</button><button id="no">'+t('Not established here','Здесь не подтверждено')+'</button></div><div aria-live="polite"><span id="result" class="result"></span><div id="answer" class="answer" hidden><small>'+types[n.kind]+' · '+n.reviewed+'</small><p>'+esc(n[lang])+'</p></div></div>':'<p>'+t('Look for a dated statement about an account transaction. Record which network and wallet version it covers.','Найдите датированное описание операции аккаунта. Укажите сеть и версию кошелька, к которым оно относится.')+'</p>';
  const issue=new URL(repo+'/issues/new');
  issue.searchParams.set('title','[Review] '+r.passport_id+' · '+date);
  issue.searchParams.set('body',['Network: '+r.network+' · '+r.passport_id,'Snapshot: '+date+' · stage '+(r.stage??'unclassified'),'Document: '+primary,'Section: '+(n?.section||''),'','What does the document establish?','','Additional primary URL, release, section and date:','','What needs correcting?','','Disclosures or uncertainties:','','Public report. Do not include private data.'].join('\n'));
  $('detail').innerHTML='<small>'+r.passport_id+' · '+date+'</small><h2>'+esc(r.network)+' · '+stage(r)+'</h2><p>'+t('Snapshot stage above. Assess the selected document separately.','Выше указан этап на дату среза. Оцените отдельно, что подтверждает выбранный документ.')+'</p>'+source(primary,t('Open source','Открыть источник')+' · '+new URL(primary).hostname)+'<p>'+esc(n?.section||'')+'</p>'+quiz+
  '<details><summary>'+t('All references and retrieval date','Все ссылки и дата загрузки')+'</summary><p id="checked">'+accessible(a)+' · '+a.checked+'</p>'+r.sources.map(u=>'<p>'+source(u,u)+'</p>').join('')+'</details><div class="line"><a href="../authority/'+lang+'/'+r.slug+'.html">Quantum Passport ↗</a><a href="../plus/index.html?lang='+lang+'&amp;compare='+r.slug+'#terminal">'+t('Compare','Сравнить')+' ↗</a></div>'+
  '<div class="line"><button id="next">'+t('Next example','Следующий пример')+'</button><button id="share">'+t('Copy link','Скопировать ссылку')+'</button><a target="_blank" rel="noopener noreferrer" href="'+esc(issue.href)+'">'+t('Draft a correction on GitHub','Подготовить исправление на GitHub')+' ↗</a></div><input hidden id="shareURL" readonly><output id="shareMsg"></output><p>'+t('Review the draft before sending it. GitHub issues are public. Keep personal information and secrets out.','Проверьте черновик перед отправкой. Обсуждения GitHub публичны. Не указывайте личные данные и секреты.')+'</p>';
  if(n)for(const id of ['yes','no'])$(id).onclick=()=>{
   $('answer').hidden=false;
   $('result').textContent=((id==='yes')===(n.kind==='direct'))?t('That matches our reading.','Совпадает с нашим разбором.'):t('Compare your reading with our note.','Сопоставьте ответ с нашим разбором.');
  };
  $('next').onclick=()=>show(notes[(notes.indexOf(n)+1)%notes.length].ticker,true);
  $('share').onclick=async()=>{try{await navigator.clipboard.writeText(url.href);$('shareMsg').textContent=t('Link copied','Ссылка скопирована')}catch{$('shareURL').hidden=false;$('shareURL').value=url.href;$('shareURL').select()}};
  if(scroll)$('detail').scrollIntoView();
 }
 $('start').onclick=()=>show('TLOS',true);
 $('mainnet').onclick=()=>{$('query').value='';$('group').value='six';list();$('filters').scrollIntoView()};
 $('cards').onclick=e=>{if(base.has(e.target.dataset.key))show(e.target.dataset.key,true)};
 $('query').oninput=$('group').onchange=list;
 const key=(params.get('network')||'TLOS').toUpperCase();
 show(base.has(key)?key:'TLOS');metrics();list();
 if(location.hash==='#monitor')$('monitor').scrollIntoView();
 $('sync').textContent=t('Local publication · checking GitHub…','Данные сайта · сверяем с GitHub…');
 try{
  const fresh=await read(remote);
  if(!validStatus(fresh,base,date))throw Error();
  for(const x of fresh.records)if(x.checked>=audit.get(x.ticker).checked)audit.set(x.ticker,x);
  $('sync').textContent=t('Checked against GitHub. Dates refer to individual sources.','Сверено с GitHub. Даты указаны для отдельных источников.');
  $('export').href=URL.createObjectURL(new Blob([JSON.stringify({...local,records:[...audit.values()]},null,2)],{type:'application/json'}));
  metrics();list();
 }catch{$('sync').textContent=t('Showing the site snapshot. GitHub refresh unavailable.','Показан срез сайта. Не удалось обновить статусы через GitHub.')}
}
load().catch(()=>{$('app').innerHTML='<a href="../authority/'+lang+'/index.html">Quantum Passport ↗</a> · '+t('Review data unavailable','Данные проверки недоступны')});

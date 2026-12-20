import {directory} from './sdk.mjs';
const $=id=>document.getElementById(id),root=$('root'),params=new URLSearchParams(location.search);
const ru=params.get('lang')==='ru',lang=ru?'ru':'en',t=(en,r)=>ru?r:en;
document.documentElement.lang=lang;
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem('lv8-'+k))??d}catch{return d}};
const put=(k,v)=>{try{localStorage.setItem('lv8-'+k,JSON.stringify(v))}catch{}};
const labels=[t('No initiative documented','Нет данных об инициативе'),t('Proposal','План'),t('Test deployment','Тестовое внедрение'),t('Mainnet option','Опция основной сети'),t('Mainnet default','По умолчанию')];
const stage=r=>r.candidate?t('Candidate','Кандидат'):r.tracked===false?t('Outside coverage','Вне выборки'):labels[r.stage]??t('Unclassified','Нет оценки');
const link=r=>'/gri/'+lang+'/'+r.slug+'.html';
const anchor=r=>'<a target="_blank" rel="noopener" href="'+link(r)+'">'+esc(r.ticker)+' · '+esc(r.network)+'</a>';
const save=(name,text,type='text/plain')=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
const csv=rows=>rows.map(row=>row.map(x=>'"'+String(x??'').replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n');
const print=()=>{document.body.classList.add('printOnly');window.print();document.body.classList.remove('printOnly')};
let feed,db,all,rows,m,stop=()=>{};
const tabs={terminal:'Terminal Pro',watch:t('Research','Обзор'),widgets:t('Widgets','Виджеты'),academy:t('Academy','Академия'),enterprise:t('Enterprise','Компания'),api:'API'};
const kinds={index:'Market Index',profile:'Profile',heat:'Heatmap',history:'Timeline',updates:'Updates'};
const options=(a,selected)=>a.map(([v,n])=>'<option value="'+esc(v)+'" '+(v===selected?'selected':'')+'>'+esc(n)+'</option>').join('');
const picker=(id,selected)=>'<select aria-label="'+id+'" id="'+id+'">'+options(all.map(r=>[r.slug,r.network]),selected)+'</select>';
function widget(type,r){
 if(type==='index')return '<h1>'+m.percent+'%</h1><p>'+m.mainnet+' / '+m.classified+' · '+t('documented mainnet support among classified networks','поддержка в основной сети среди классифицированных сетей')+'</p>';
 if(type==='profile')return '<h2>'+anchor(r)+'</h2>'+stage(r)+'<p>'+esc(r.question||r.chain||'')+'</p>';
 if(type==='heat')return '<p>0–4 · '+t('stage, ? unknown','этап, ? нет оценки')+'</p><div class="heat">'+rows.map(x=>'<a target="_blank" rel="noopener" class="s'+x.stage+'" href="'+link(x)+'">'+esc(x.ticker)+' '+(x.stage??'?')+'</a>').join('')+'</div>';
 if(type==='history')return anchor(r)+(r.candidate?'<p>'+stage(r)+'</p>':r.timeline.map(x=>'<p>'+x.release+' · '+stage(x)+'</p>').join(''));
 return feed.transitions.slice(-3).reverse().map(x=>'<h2>'+x.to+'</h2>'+x.changes.map(c=>esc(c.ticker)+' · '+esc(c.event)+' '+(c.before||'?')+' → '+(c.after||'?')).join('<br>')).join('');
}
function globe(){
 const matchMediaSmall=matchMedia('(max-width: 700px)'),c=$('sphere'),ctx=c.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const pts=rows.map((r,i)=>{const y=1-(2*i+1)/rows.length,l=Math.sqrt(1-y*y);return {r,y,x:l*Math.cos(2.4*i),z:l*Math.sin(2.4*i)}});
 let angle=0,frame=0,last=0,points=[],visible=true,paused=reduce.matches,start=null;
 function paint(){
  ctx.clearRect(0,0,600,390);
  const a=Math.sin(angle),b=Math.cos(angle);
  points=pts.map(p=>({x:300+170*(p.x*b+p.z*a),y:194+p.y*170,z:p.z*b-p.x*a,r:p.r})).sort((a,b)=>a.z-b.z);
  ctx.strokeStyle='#5e99b94a';ctx.lineWidth=1;
  for(let i=1;i<=5;i++){ctx.beginPath();ctx.ellipse(300,194,i*34,170,0,0,Math.PI*2);ctx.stroke()}
  for(const p of points){ctx.globalAlpha=.6+p.z*.39;ctx.fillStyle=p.r.stage===null?'#98a9be':p.r.stage>=3?'#7cfacf':'#7db7ff';ctx.beginPath();ctx.arc(p.x,p.y,5+p.z*3,0,Math.PI*2);ctx.fill()}
  ctx.globalAlpha=1;
 }
 function tick(now){const dt=now-last;if(dt>=(matchMediaSmall.matches?49:32)){angle+=Math.min(65,dt)*.00019;paint();last=now}frame=requestAnimationFrame(tick)}
 function run(){cancelAnimationFrame(frame);paint();if(visible&&!paused&&!document.hidden)frame=requestAnimationFrame(tick);$('spin').textContent=paused?t('Rotate','Вращать'):t('Pause','Пауза')}
 $('spin').onclick=()=>{paused=!paused;run()};
 const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;run()});io.observe(c);
 document.addEventListener('visibilitychange',run);
 c.onpointerdown=e=>{start=e.clientX;paused=true;run()};
 c.onpointermove=e=>{if(start!==null){angle+=(e.clientX-start)*.015;start=e.clientX;paint()}};
 c.onpointerleave=c.onpointercancel=()=>start=null;
 c.onpointerup=e=>{start=null;const b=c.getBoundingClientRect(),dist=p=>Math.hypot((e.clientX-b.left)*600/b.width-p.x,(e.clientY-b.top)*390/b.height-p.y);
 const p=points.reduce((a,b)=>dist(a)<dist(b)?a:b);$('point').innerHTML=anchor(p.r)+' · '+stage(p.r)};
 c.onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();paused=true;angle+=e.key==='ArrowRight'?.2:-.2;run()}};
 run();stop=()=>{io.disconnect();cancelAnimationFrame(frame);document.removeEventListener('visibilitychange',run)};
}
function terminal(){
 root.innerHTML='<div class="hero"><div><small>GLOBAL INTELLIGENCE　/　'+m.reviewed+'</small><h1>Terminal Pro</h1><p>'+m.total+t(' indexed networks · ',' сетей в выборке · ')+(all.length-m.total)+t(' candidates outside the index',' кандидатов вне индекса')+'</p>'+widget('index')+'<small>'+t('Sphere: one point per indexed network. Green = mainnet, blue = other classified, grey = unknown. Positions are illustrative.','На сфере по точке на сеть из выборки. Зелёный — основная сеть, синий — прочие оценки, серый — нет оценки. Позиции условные.')+'</small></div><div><canvas id="sphere" tabindex="0" aria-label="100 networks" width="600" height="390"></canvas><div class="row"><button id="spin"></button><span id="point"></span></div></div></div>'+
 '<section id="paper"></section><div class="row"><input type="search" id="q" placeholder="BTC, LV-ETH, eip155:2741…" aria-label="Search"><select id="group" aria-label="Filter">'+options([['all',t('All','Все')],['star','★ '+t('Watchlist','Избранное')],['candidate',t('Candidates','Кандидаты')],['null',stage({stage:null})],...labels.map((v,i)=>[String(i),v])],get('filter','all'))+'</select><output id="num"></output></div><div id="list" class="grid"></div>';
 const shared=params.has('compare');let keys=shared?(params.get('compare')===''?[]:db.selection(params.get('compare'))):null;
 const fav=new Set(get('stars',[])),selected=new Set(shared?(keys||[]):get('compare',['btc','eth','sol']).filter(k=>db.find(k)).slice(0,10));
 function persist(){
  if(!shared){put('compare',[...selected]);return}
  keys=[...selected];params.set('compare',[...selected].join(','));
  history.replaceState(null,'','?'+params+'#terminal');
  $('language').href='?lang='+(ru?'en':'ru')+'&compare='+encodeURIComponent(params.get('compare'))+'#terminal';
 }
 if(shared)$('group').value='all';
 function refresh(){
  const f=$('group').value,q=$('q').value.trim().toLowerCase();
  const hits=all.filter(r=>(r.passport_id+' '+r.network+' '+r.ticker+' '+r.slug+' '+(r.chain||'')).toLowerCase().includes(q)&&(f==='all'||(f==='star'?fav.has(r.slug):f===(r.candidate?'candidate':String(r.stage)))));
  $('num').textContent=hits.length+' / '+all.length;
  $('list').innerHTML=hits.map(r=>'<article>'+anchor(r)+'<small>'+stage(r)+' · '+esc(r.chain||r.ticker)+'</small><a href="/authority/'+lang+'/'+r.slug+'.html">'+esc(r.passport_id)+' ↗</a> · <a href="/authority/files/'+r.slug+'.pdf" download>PDF ↓</a><div class="row"><button aria-label="Watch '+r.slug+'" data-star="'+r.slug+'">'+(fav.has(r.slug)?'★':'☆')+'</button><button data-add="'+r.slug+'" '+(selected.has(r.slug)?'class="on"':selected.size>=10?'disabled':'')+'>'+(selected.has(r.slug)?'−':'+')+' '+t('Compare','Сравнить')+'</button></div></article>').join('')||t('No results','Нет совпадений');
  const chosen=selected.size?db.compare([...selected]):[];
  const table=[['ID',t('Network','Сеть'),t('Stage','Этап'),t('Links','Ссылки'),t('Date','Дата')],...chosen.map(r=>[r.passport_id,r.network,stage(r),r.sources.length,r.candidate?feed.registry_date:m.reviewed])];
  const url='https://lattivane.com/plus/index.html?lang='+lang+'&compare='+[...selected].join(',')+'#terminal';
  const notice=shared?'<p class="noPrint">'+(!keys?t('Invalid comparison link.','Некорректная ссылка на сравнение.'):t('Shared view. Your personal selection is unchanged.','Режим по ссылке. Личный список сравнения сохранён.'))+' <a href="?lang='+lang+'#terminal">'+t('My comparison','Моё сравнение')+'</a></p>':'';
  $('paper').innerHTML=notice+'<h2>'+t('Comparison','Сравнение')+' · '+selected.size+'/10</h2><small>'+t('Documented options only. No security rating.','Только документированные возможности. Не оценка безопасности.')+'</small><div class="scroll"><table>'+table.map((row,i)=>'<tr>'+row.map((v,j)=>'<td>'+(i&&j===0?'<a href="/authority/'+lang+'/'+chosen[i-1].slug+'.html">'+esc(v)+'</a>':esc(v))+'</td>').join('')+(i?'<td class="noPrint"><button aria-label="Remove '+chosen[i-1].slug+'" data-add="'+chosen[i-1].slug+'">×</button></td>':'')+'</tr>').join('')+'</table></div><div class="row"><button id="share" '+(chosen.length?'':'disabled')+'>'+t('Copy link','Скопировать ссылку')+'</button><button id="csv">CSV ↓</button><button id="print">'+t('Print / PDF','Печать / PDF')+'</button><button id="clear">'+t('Clear','Очистить')+'</button></div>';
  $('share').onclick=async()=>{
   try{await navigator.clipboard.writeText(url);$('share').textContent=t('Copied','Скопировано')}
   catch{const input=document.createElement('input');input.readOnly=true;input.value=url;$('share').replaceWith(input);input.select()}
  };
  $('csv').onclick=()=>save('comparison.csv','\ufeff'+csv(table.map((line,i)=>[...line,i?'https://lattivane.com/authority/'+lang+'/'+chosen[i-1].slug+'.html':'Quantum Passport'])),'text/csv');$('print').onclick=print;
  $('clear').onclick=()=>{selected.clear();persist();refresh()};
 }
 function toggle(e){const {star,add}=e.target.dataset,key=star||add;if(!key)return;const set=star?fav:selected;if(set.has(key))set.delete(key);else if(star||set.size<10)set.add(key);if(star)put('stars',[...set]);else persist();refresh()}
 $('list').onclick=$('paper').onclick=toggle;$('q').oninput=refresh;$('group').onchange=()=>{put('filter',$('group').value);refresh()};refresh();globe();
}
function watch(){
 const c=feed.review.checks;
 root.innerHTML='<h1>'+t('Research monitor','Мониторинг исследований')+'</h1><div class="row"><a class="btn" href="monthly.md" download>'+t('Monthly review · interim','Обзор месяца · промежуточный')+' ↓</a><a href="review.json">JSON</a><a href="https://csrc.nist.gov/projects/post-quantum-cryptography">NIST PQC ↗</a></div>'+
 '<p>'+m.reviewed+' · '+t('Days since snapshot','Дней с даты среза')+' '+Math.floor((Date.now()-Date.parse(m.reviewed))/86400000)+(Date.now()-Date.parse(m.reviewed)>=2592000000?' · '+t('Review due','Пора обновить'):'')+'</p><section><h2>'+t('Documented mainnet options / classified','Поддержка в основной сети / классифицировано')+'</h2>'+feed.releases.map(a=>'<small>'+(a.version||a.reviewed)+' · '+a.mainnet+'/'+a.classified+'</small><div class="bar" style="width:'+100*a.mainnet/a.classified+'%"></div>').join('')+'<p>'+t('Changing coverage affects the percentage.','Изменение охвата влияет на процент.')+'</p></section>'+
 '<section><h2>HASH · 2026-12-18</h2>'+t('The account migration roadmap supports a proposal. Deployment is not established by the roadmap.','План перехода для аккаунтов обосновывает этап «План». Он не подтверждает внедрение.')+' <a href="'+link(db.find('hash'))+'">HASH ↗</a></section><section><h2>'+t('Open questions','Открытые вопросы')+' · '+c.length+'</h2><p>'+feed.review.date+' · '+t('First source sampled per question. A keyword is a review lead only. Unconfirmed retrieval does not mean a broken link.','Проверены фрагменты первого источника по каждому вопросу. Ключевое слово требует проверки. Если текст получить не удалось, ссылка всё ещё может работать.')+'</p>'+c.slice().sort((a,b)=>Number(b.keyword)-Number(a.keyword)).map(x=>'<details><summary>'+x.ticker+' · '+(x.result==='unconfirmed'?t('Retry','Повторить'):x.keyword?t('Keyword match','Ключевое слово'):t('Excerpt read','Фрагмент получен'))+'</summary>'+anchor(db.find(x.ticker))+'<p>'+esc(db.find(x.ticker).question)+'</p><a href="'+esc(x.url)+'">'+t('Source','Источник')+' ↗</a></details>').join('')+'</section>';
}
function widgets(){
 root.innerHTML='<h1>'+tabs.widgets+'</h1><div class="row"><select id="kind" aria-label="Widget">'+options(Object.entries(kinds),'index')+'</select>'+picker('network','btc')+'</div><textarea readonly id="snippet" aria-label="HTML"></textarea><p>'+t('Copy this HTML. If frames are restricted, use the direct link.','Скопируйте HTML. Если встраивание ограничено, используйте прямую ссылку.')+'</p><a id="direct" target="_blank">↗</a><section id="preview"></section>';
 function render(){
  const type=$('kind').value,r=db.find($('network').value);
  $('network').hidden=!['history','profile'].includes(type);
  const u='https://lattivane.com/plus/index.html?lang='+lang+'&widget='+type+'&id='+r.slug;
  $('snippet').value='<iframe loading="lazy" title="LATTIVANE '+kinds[type]+'" src="'+u.replaceAll('&','&amp;')+'" width="100%" height="420" style="border:0"></iframe><a href="'+u.replaceAll('&','&amp;')+'">LATTIVANE ↗</a>';
  $('direct').href=u;$('direct').textContent=kinds[type]+' ↗';$('preview').innerHTML=widget(type,r);
 }
 $('kind').onchange=$('network').onchange=render;render();
}
function academy(){
 const lessons=[
 ['Qubit',t('A qubit can be in a superposition. Measurement gives a classical result. A probability describes repeated preparations.','Кубит может находиться в суперпозиции. При измерении получают классический результат. Вероятность описывает повторные приготовления.'),t('Is one measurement a probability distribution?','Одно измерение даёт всё распределение вероятностей?'),false],
 ['PQC',t('Post-quantum migration starts with an inventory of uses, owners and dependencies. A new standard alone does not update a network.','Переход начинается с учёта применений, владельцев и зависимостей. Публикация стандарта сама по себе не обновляет сеть.'),t('Does publication mean rollout?','Публикация означает внедрение?'),false],
 ['ML-KEM · FIPS 203',t('Key encapsulation helps two parties establish a shared secret. It serves a different purpose from a signature.','Инкапсуляция ключа помогает сторонам установить общий секрет. У подписи другая задача.'),t('Is ML-KEM used to establish a shared secret?','ML-KEM помогает установить общий секрет?'),true],
 ['ML-DSA · FIPS 204 / SLH-DSA · FIPS 205',t('These are digital signature standards. A verifier checks a signature on a message using a public key.','Это стандарты цифровой подписи. Проверяющий использует открытый ключ для проверки подписи сообщения.'),t('Does a signature by itself hide the message?','Подпись сама скрывает содержание сообщения?'),false],
 ['Mainnet',t('A test environment is separate from production. An optional signing path may require a compatible wallet.','Тестовая среда отделена от основной сети. Для дополнительного способа подписи может понадобиться совместимый кошелёк.'),t('Can an option exist without being the default?','Возможна поддержка без включения по умолчанию?'),true]];
 const done=new Set(get('lessons',[]));
 root.innerHTML='<h1>Academy 2.0</h1><a href="https://csrc.nist.gov/projects/post-quantum-cryptography">NIST PQC ↗</a><p id="score"></p><progress id="progress" max="5"></progress><section><label>'+t('Probability of 1 · illustrative model','Вероятность 1 · учебная модель')+' <input id="prob" type="range" min="0" max="100" value="50"></label><output id="out"></output><div class="bar" id="bar"></div></section>'+
 lessons.map(([name,desc,q],i)=>'<section><h2>'+name+'</h2><p>'+desc+'</p>'+q+'<div class="row"><button data-i="'+i+'" data-a="1">'+t('Yes','Да')+'</button><button data-i="'+i+'" data-a="0">'+t('No','Нет')+'</button><output id="res'+i+'"></output></div></section>').join('')+
 '<details><summary>'+t('Glossary','Словарь')+'</summary><p>'+t('PQC — post-quantum cryptography. KEM — key encapsulation mechanism. FIPS — Federal Information Processing Standards. Mainnet — production network.','PQC — постквантовая криптография. KEM — механизм инкапсуляции ключа. FIPS — федеральные стандарты обработки информации США. Mainnet — основная сеть.')+'</p></details>';
 function progress(){$('progress').value=done.size;$('score').textContent=t('Completed','Пройдено')+' '+done.size+'/5';for(const i of done)$('res'+i).textContent='✓'}
 $('prob').oninput=()=>{const v=$('prob').value;$('bar').style.width=v+'%';$('out').textContent='P(0) = '+(100-v)+'% · P(1) = '+v+'%'};$('prob').oninput();progress();
 for(const b of root.querySelectorAll('[data-i]'))b.onclick=()=>{const i=+b.dataset.i;if(Boolean(+b.dataset.a)===lessons[i][3]){done.add(i);put('lessons',[...done]);progress()}else $('res'+i).textContent=t('Review this lesson','Повторите урок')};
}
function enterprise(){
 const checks=[t('Owner assigned','Назначен ответственный'),t('Dependencies inventoried','Зависимости учтены'),t('Supplier plan reviewed','План поставщика изучен'),t('Pilot scoped','Определены рамки пилота'),t('Rollback agreed','Согласован откат')];
 let records=[];
 root.innerHTML='<h1>Enterprise Readiness</h1><p>'+t('Session only. Use generic labels. Never enter private keys, personal data or confidential details.','Только на время просмотра раздела. Используйте условные названия. Не вводите ключи, персональные или конфиденциальные данные.')+'</p><section><div class="row"><button id="bank">'+t('Bank demo','Пример банка')+'</button><button id="tech">'+t('Technology demo','Пример ИТ-компании')+'</button><button id="reset">'+t('Reset','Сброс')+'</button></div><form id="inventory" class="row"><input required maxlength="70" id="system" placeholder="'+t('System','Система')+'"><input required maxlength="70" id="use" placeholder="TLS / signing"><input required maxlength="60" id="owner" placeholder="'+t('Team','Команда')+'"><button>+ '+t('Add','Добавить')+'</button></form>'+checks.map((v,i)=>'<label><input id="c'+i+'" type="checkbox"> '+v+'</label>').join('')+'</section><section id="paper"></section>';
 function draw(){
  const todo=checks.filter((_,i)=>!$('c'+i).checked);
  $('paper').innerHTML='<h2>LATTIVANE · '+t('Migration plan','План миграции')+'</h2><p>'+t('Self-reported process steps, not certification','Самооценка процессов без сертификации')+' · '+(5-todo.length)+'/5</p>'+records.map((r,i)=>'<p>'+r.map(esc).join(' · ')+' <button data-del="'+i+'">×</button></p>').join('')+'<h2>'+t('Next steps','Дальнейшие шаги')+'</h2><ol>'+(!records.length?'<li>'+t('Add systems','Добавьте системы')+'</li>':'')+todo.map(v=>'<li>'+t('Confirm','Подтвердить')+' · '+v+'</li>').join('')+'<li>'+t('Schedule a review','Назначить повторную проверку')+'</li></ol><div class="row"><button id="pdf">'+t('Print / PDF','Печать / PDF')+'</button><button id="export">CSV ↓</button></div>';
  $('pdf').onclick=print;$('export').onclick=()=>save('inventory.csv','\ufeff'+csv([['System','Use','Team'],...records]),'text/csv');
  for(const b of root.querySelectorAll('[data-del]'))b.onclick=()=>{records.splice(+b.dataset.del,1);draw()};
 }
 function set(r,n){records=r;checks.forEach((_,i)=>$('c'+i).checked=i<n);draw()}
 $('reset').onclick=()=>set([],0);$('bank').onclick=()=>set([['Demo · Banking API','TLS','Platform'],['Demo · Payments','Signing','Payments']],2);$('tech').onclick=()=>set([['Demo · Releases','Code signing','Build team']],1);
 $('inventory').onsubmit=e=>{e.preventDefault();records.push(['system','use','owner'].map(id=>$(id).value));e.target.reset();draw()};
 checks.forEach((_,i)=>$('c'+i).onchange=draw);draw();
}
function api(){
 root.innerHTML='<h1>API Explorer</h1><p>'+t('Choose a record to preview JSON from the downloaded feed.','Выберите запись для просмотра JSON из загруженного набора.')+'</p>'+picker('record','btc')+'<div class="row"><a href="feed.json">feed.json</a><a href="sdk.mjs">SDK</a><a href="/gri/developer.zip">GRI SDK ↓</a><a href="https://github.com/Lattivane/quantum-intelligence/blob/main/ADOPTION.md">GitHub ↗</a></div><pre id="code"></pre><pre id="json"></pre>';
 $('record').onchange=()=>{const key=$('record').value;$('code').textContent="const data = await fetch('https://lattivane.com/plus/feed.json').then(r=>r.json())\nconsole.log(data.records.find(r=>r.slug==='"+key+"'))";$('json').textContent=JSON.stringify(db.find(key),null,2)};$('record').onchange();
}
function render(){
 stop();stop=()=>{};
 const type=params.get('widget');
 if(Object.hasOwn(kinds,type)){
  document.body.className='embed';
  root.innerHTML='<small>'+m.reviewed+' · '+kinds[type]+'</small>'+widget(type,db.find(params.get('id')||'btc')||db.find('btc'))+'<p><a target="_blank" rel="noopener" href="https://lattivane.com/plus/index.html">◈ LATTIVANE ↗</a></p>';return;
 }
 const current=Object.hasOwn(tabs,location.hash.slice(1))?location.hash.slice(1):'terminal';
 $('nav').innerHTML=Object.entries(tabs).map(([id,name])=>'<a class="'+(id===current?'on':'')+'" href="#'+id+'">'+name+'</a>').join('');
 $('nav').insertAdjacentHTML('beforeend','<a href="/authority/'+lang+'/index.html">Passport ↗</a>');
 $('language').textContent=ru?'EN':'RU';$('language').href='?lang='+(ru?'en':'ru')+(params.has('compare')?'&compare='+encodeURIComponent(params.get('compare')):'')+'#'+current;
 ({terminal,watch,academy,enterprise,widgets,api})[current]();window.scrollTo(0,0);
}
try{
 const response=await fetch('feed.json',{cache:'no-cache'});if(!response.ok)throw Error();
 feed=await response.json();db=directory(feed);all=feed.records;rows=all.filter(r=>!r.candidate);m=feed.snapshot;
 if(all.some(r=>r.passport_id!=='LV-'+r.slug.toUpperCase()||(r.candidate&&r.stage!==null))||rows.length!==m.total||rows.filter(r=>r.stage!==null).length!==m.classified)throw Error();
 render();window.addEventListener('hashchange',render);
}catch(err){console.error(err);root.innerHTML='<a href="/research-desk.html">Research dashboard ↗</a> · '+t('Unable to load this view','Не удалось открыть раздел')}

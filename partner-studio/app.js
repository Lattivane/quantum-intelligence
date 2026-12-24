(()=>{'use strict';const p=window.LVPartner,$=id=>document.getElementById(id),ru=document.documentElement.lang==='ru',lang=ru?'ru':'en',l=(a,b)=>ru?b:a;let data,vendors,brief;
const stage=s=>s===null?l('Unclassified','Недостаточно данных'):[l('No initiative evidenced','Инициатива не подтверждена'),l('Proposal','Предложение'),l('Testing','Тестирование'),l('Mainnet option','Опция основной сети'),l('Mainnet default','По умолчанию в основной сети')][s];
const vendorStage=s=>({research:l('Research','Исследование'),plan:l('Plan','План'),pilot:l('Pilot','Пилот'),available:l('Available','Доступно'),default:l('Default','По умолчанию')})[s]||s;
function node(t,txt){const e=document.createElement(t);if(txt!==undefined)e.textContent=txt;return e}
function opt(value,label){const x=node('option',label);x.value=value;return x}
function link(url,text){const a=node('a',text||url);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}
function block(title){const a=node('div');a.className='doccard';a.append(node('h3',title));return a}
function list(rows){const el=node('ul');for(const r of rows){const li=node('li');li.append(r);el.append(li)}return el}
function render(b){const out=$('brief');out.replaceChildren();$('empty').hidden=true;$('buttons').hidden=false;out.append(node('p',b.sectorLabel+' · '+b.scope));const alert=node('p',b.disclaimer);alert.className='warning';out.append(alert);
 const n=block(l('Network authorization evidence','Данные об авторизации транзакций')+' · '+b.networkReviewed);
 for(const a of b.networks){const status=node('p',a.ticker+' · '+a.network+' — '+stage(a.stage));status.className='statusline';n.append(status,list(a.sources.map(s=>link(s))));if(a.question)n.append(node('p',l('Open research question (English): ','Открытый вопрос исследования (англ.): ')+a.question));}out.append(n);
 const v=block(l('Independent supplier disclosure','Отдельное заявление поставщика'));
 if(b.vendor){v.append(node('p',b.vendor.company+' · '+b.vendor.date+' · '+vendorStage(b.vendor.stage)),node('p',b.vendor.scope),node('p',b.vendor.summary),node('p',b.vendor.limit),link(b.vendor.url,l('Primary source','Первоисточник')))}else v.append(node('p',l('No supplier selected. Its evidence is not established.','Поставщик не выбран. Доказательства поставщика не определены.')));v.append(node('p',l('This disclosure does not establish interoperability with the selected networks.','Это заявление не подтверждает совместимость с выбранными сетями.')));out.append(v);
 const a=block(l('Public evidence intake','Перечень публичных материалов'));a.append(node('p',l('Reported by you, not independently verified.','По словам команды; независимой проверки не было.')),list(b.items.map(z=>(z.reported?l('Reported: ','Со слов команды: '):l('Missing / unknown: ','Нет / неизвестно: '))+z.title)));out.append(a);
 const road=block(l('Illustrative 90-day review plan','Пример плана проверки на 90 дней'));for(const ph of b.phases)road.append(node('h3',ph.title),list(ph.actions));out.append(road);
 const st=block(l('Standards reference, not certification','Справочник стандартов, не сертификация'));for(const s of b.standards)st.append(link(s.url,s.title),node('p',s.purpose));out.append(st);
 $('pilotlink').href='/enterprise/pilot-'+lang+(['bank','wallet','exchange'].includes(b.sector)?'?sector='+b.sector:'?sector=software');
}
function request(){return {lang,sector:$('sector').value,tickers:['network0','network1','network2'].map(id=>$(id).value).filter(Boolean),vendor:$('vendor').value||null,artifacts:[...$('artifacts').querySelectorAll('input:checked')].map(x=>x.value)}}
function generate(){try{brief=p.build(data,vendors,request());render(brief);$('error').textContent=''}catch{brief=null;$('brief').replaceChildren();$('empty').hidden=false;$('buttons').hidden=true;$('error').textContent=l('Choose one to three distinct networks and valid selections.','Выберите от одной до трех разных сетей и корректные параметры.')}}
function download(type,name,text){const u=URL.createObjectURL(new Blob([text],{type}));const a=node('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}
$('form').onsubmit=e=>{e.preventDefault();generate()};$('json').onclick=()=>{if(brief)download('application/json','lattivane-pilot-'+brief.networkReviewed+'.json',JSON.stringify(brief,null,2)+'\n')};$('md').onclick=()=>{if(brief)download('text/markdown','lattivane-pilot-'+brief.networkReviewed+'.md',p.markdown(brief))};$('print').onclick=()=>window.print();
$('form').onchange=()=>{brief=null;$('brief').replaceChildren();$('empty').hidden=false;$('buttons').hidden=true;$('error').textContent='';$('pilotlink').href='/enterprise/pilot-'+lang};
async function fetchJSON(url){const r=await fetch(url,{credentials:'omit'});if(!r.ok)throw Error('network');return r.json()}
(async()=>{try{[data,vendors]=await Promise.all([fetchJSON('/verify/snapshot.json'),fetchJSON('/enterprise/evidence.json')]);const qs=new URLSearchParams(location.search),sector=qs.get('sector'),network=qs.get('network'),vendor=qs.get('vendor');
 $('sector').replaceChildren(...Object.keys(p.SECTORS).map(s=>opt(s,p.SECTORS[s][lang])));$('sector').value=Object.hasOwn(p.SECTORS,sector)?sector:'wallet';
 for(const id of ['network0','network1','network2']){$(id).replaceChildren(...(id==='network0'?[]:[opt('',l('None','Не выбрано'))]),...data.networks.map(n=>opt(n.ticker,n.ticker+' · '+n.network)));const requested=id==='network0'?network:qs.get(id);$(id).value=data.networks.some(n=>n.ticker===requested)?requested:(id==='network0'?'BTC':'')}
 $('vendor').replaceChildren(opt('',l('None — separate review needed','Не выбрано — нужна отдельная проверка')),...vendors.map(v=>opt(v.id,v.company+' · '+v.scope[lang])));if(vendors.some(v=>v.id===vendor))$('vendor').value=vendor;
 for(const a of p.ARTIFACTS){const label=node('label'),input=node('input');label.className='checkitem';input.type='checkbox';input.value=a.id;label.append(input,node('span',a.name[ru?1:0]));$('artifacts').append(label)}
 for(const id of ['sector','network0','network1','network2','vendor','build'])$(id).disabled=false;
 $('loaded').textContent=l('Network snapshot: ','Снимок сетей: ')+data.snapshot.reviewed+' · '+data.networks.length+' '+l('networks; supplier disclosures: ','сетей; заявления поставщиков: ')+vendors.length;
 generate();
 }catch{$('loaded').textContent=l('Could not load the published records. No brief was generated.','Не удалось загрузить опубликованные записи. План не сформирован.')}})();
})();

// Node 20+. No external dependencies or network calls.
const fs=require('node:fs'), path=require('node:path');
const {validate}=require('../integration/core.js');
const commercial=require('../commercial/build.cjs');
const base='https://lattivane.com/breakthrough/';
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function rank(input){
 const {networks,snapshot}=validate(input);
 return networks.map(n=>({...n,id:'LV-'+n.ticker,reviewed:snapshot.reviewed,
   rank:n.stage===null?null:1+networks.filter(other=>other.stage>n.stage).length
 })).sort((a,b)=>(a.rank??Infinity)-(b.rank??Infinity)||a.ticker.localeCompare(b.ticker,'en'));
}
const css=`*{box-sizing:border-box}body{color:#eff6ff;background:radial-gradient(ellipse at top right,#102f46,transparent 55%),#05080d;margin:auto;max-width:1080px;padding:clamp(16px,4vw,56px);font:16px/1.55 system-ui;min-height:100vh}a{color:#89dcff;text-underline-offset:4px}nav{display:flex;flex-wrap:wrap;gap:18px}b,small{letter-spacing:.12em;color:#aec7db}h1{font-size:clamp(32px,5vw,62px);line-height:1.06;max-width:19ch}p{max-width:70ch;color:#c6d4df}table{width:100%;border-collapse:collapse;margin-top:24px}td,th{text-align:start;padding:14px 6px;border-bottom:1px solid #254050;overflow-wrap:anywhere}input,textarea{font:inherit;background:#0c1923;color:white;padding:12px;border:1px solid #557188;border-radius:8px;width:100%}summary{cursor:pointer;color:#97e3ff}strong{color:#9be4ff}article{border-left:3px solid #62ceff;padding-left:16px} @media(max-width:580px){td,th{font-size:13px;padding:12px 3px}td:nth-child(2){max-width:34vw}} `;
function generate(input){
 const rows=rank(input), date=input.snapshot.reviewed;
 const out={'api/v1/index.json':JSON.stringify({schema:1,reviewed:date,records:rows},null,2),'style.css':css};
 for(const row of rows)out['api/v1/'+row.id+'.json']=JSON.stringify(row,null,2);
 const locales=['en','ru','de','es','tr'];
 const reports=commercial();
 for(const lang of locales)out['reports/'+lang+'.html']=reports[lang+'.html'];
 const urls=[];
 let md='# Quantum Passport · '+date+'\n\n[Рейтинг на сайте](https://lattivane.com/authority/ru/index.html#rank) · [Team report](../commercial/README.md) · [Developer guide and pilot proposals](README.md)\n\nRanks compare documented deployment stages only. Ties share a place. Unclassified records have no rank. This snapshot is not a security assessment.\n\n| Rank | Passport | Stage | Sources |\n|---:|---|---|---:|\n';
 for(const lang of ['en','ru']){
   const ru=lang==='ru', page=lang+'.html';
   const title=ru?'Этапы постквантовой миграции':'Post-quantum migration stages';
   const description=ru?'Сравните опубликованные планы, тесты и внедрения. Одинаковый этап даёт одинаковое место. Место не отражает уровень безопасности.':'Compare published proposals, tests and deployments. Equal stages share a rank. Rank does not measure security.';
   const stages=ru?['Этап 0','Предложение','Тестирование','Опция в основной сети','По умолчанию в основной сети']:['Stage 0','Proposal','Testing','Mainnet option','Mainnet default'];
   const label=n=>n.stage===null?(ru?'Нет оценки':'Unclassified'):stages[n.stage];
   const passport=n=>'https://lattivane.com/authority/'+lang+'/'+n.ticker.toLowerCase()+'.html';
   urls.push(page);
   let table='';
   for(const n of rows){
     const name=esc(n.network), url=passport(n), file='cards/'+lang+'-'+n.id+'.html';
     const frame='<iframe title="Quantum Passport '+n.ticker+'" src="'+base+file+'" width="340" height="300" style="max-width:100%;border:0" loading="lazy" referrerpolicy="no-referrer" sandbox="allow-popups allow-popups-to-escape-sandbox"></iframe>';
     out[file]=`<!doctype html><html lang="${lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><link rel="stylesheet" href="../style.css"><title>${n.id}</title><article><small>LATTIVANE · ${date}</small><h2><a target="_blank" rel="noopener noreferrer" href="${url}">${name} ↗</a></h2><strong>${label(n)}</strong><p>${ru?'Исследовательская запись без сертификации':'Research record only · No certification'}</p></article></html>`;
     table+=`<tr><td>${n.rank??'—'}</td><td><a href="${url}">${name}</a><br>${n.ticker}</td><td>${label(n)}</td><td><details><summary>${ru?'Виджет':'Embed'}</summary><a href="${file}">↗ ${n.id}</a><textarea aria-label="HTML ${n.id}" readonly>${esc(frame)}</textarea></details></td></tr>`;
     if(!ru)md+='| '+(n.rank??'—')+' | ['+name+' ('+n.ticker+')]('+url+') | '+label(n)+' | '+n.sources.length+' |\n';
   }
   out[page]=`<!doctype html><html lang="${lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} · LATTIVANE</title><meta name="description" content="${description}"><link rel="canonical" href="${base+page}"><link rel="alternate" hreflang="ru" href="${base}ru.html"><link rel="alternate" hreflang="en" href="${base}en.html"><link rel="stylesheet" href="style.css">
<nav><a href="/">LATTIVANE</a><a href="/lab.html#home">3D Lab</a><a href="en.html">EN</a><a href="ru.html">RU</a><a href="api/v1/index.json">JSON API</a></nav>
<main><h1>${title}</h1><b>${date} · ${input.snapshot.classified} / ${rows.length} ${ru?'с оценкой':'classified'}</b><p>${description}</p>
<nav>${ru?'Пример отчёта':'Sample report'} ${locales.map(l=>'<a href="reports/'+l+'.html">'+l.toUpperCase()+'</a>').join(' ')}<a href="https://lattivane-reports.neatbadge515.chatgpt.site/#lang=${lang}&amp;plan=team&amp;list=BTC,ETH,SOL">${ru?'Запросить отчёт для команды':'Request a team report'} ↗</a></nav>
<p><label>${ru?'Название или тикер':'Network or ticker'}<input type="search" placeholder="Bitcoin, ETH, SOL"></label></p><output aria-live="polite">${rows.length}</output>
<table><thead><tr><th>#</th><th>${ru?'Сеть':'Network'}</th><th>${ru?'Этап':'Stage'}</th><th>HTML</th></tr></thead><tbody>${table}</tbody></table></main><script src="filter.js"></script></html>`;
 }
 out['filter.js']=`document.querySelector('input').oninput=function(){
 const tokens=this.value.toLowerCase().split(/[, ]+/).filter(Boolean);
 let count=0;
 for(const row of document.querySelectorAll('tbody tr')){
 const cell=row.cells[1], name=cell.querySelector('a').textContent.toLowerCase();
 row.hidden=tokens.length>0&&!tokens.some(t=>name.includes(t)||cell.lastChild.textContent.toLowerCase()===t);
 if(!row.hidden)count++;
 }
 document.querySelector('output').value=count;
 };`;
 out['sitemap.xml']='<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(u=>'<url><loc>'+base+u+'</loc></url>').join('')+'</urlset>';
 return {out,md};
}
if(require.main===module){
 const dir=process.argv[2]; if(!dir)throw Error('Specify a new output directory');
 const {out,md}=generate(require('../data/networks.json'));
 fs.mkdirSync(dir);
 for(const [file,body] of Object.entries({...out,'RANKING.md':md})){
 const dest=path.join(dir,file);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,body,{flag:'wx'});
 }
}
module.exports={rank,generate};

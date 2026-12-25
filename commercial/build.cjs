// Node 20+, no network calls. Run from the repository root.
const fs = require('node:fs');
const {validate} = require('../integration/core.js');
const data = validate(require('../data/networks.json'));
const languages = {
 en:['Compare migration plans','No classification','Proposal','Testing','Optional on mainnet','Default on mainnet','Sources','Free comparison','Request a team report','The stages describe published evidence. They do not certify security. Check the scope and release date before making a decision.','Request only. No payment.'],
 ru:['Сравнение планов миграции','Нет оценки','Предложение','Тестирование','Опция в основной сети','По умолчанию в основной сети','Источники','Бесплатное сравнение','Запросить отчёт для команды','Этапы отражают опубликованные данные и не подтверждают безопасность. Перед решением проверьте область применения и дату релиза.','Заявка без оплаты.'],
 tr:['Geçiş planlarını karşılaştırın','Sınıflandırılmadı','Öneri','Test','Ana ağda isteğe bağlı','Ana ağda varsayılan','Kaynaklar','Ücretsiz karşılaştırma','Ekip raporu isteyin','Aşamalar yayımlanmış belgelere dayanır. Güvenlik garantisi vermez. Kapsamı ve sürüm tarihini kontrol edin.','Başvuru ücretsizdir.'],
 es:['Compara los planes de migración','Sin clasificar','Propuesta','Pruebas','Opcional en la red principal','Predeterminado en la red principal','Fuentes','Comparación gratuita','Solicitar informe para el equipo','Las etapas reflejan documentos publicados. No certifican la seguridad. Revisa el alcance y la fecha de publicación.','Solicitud sin pago.'],
 de:['Migrationspläne vergleichen','Ohne Einstufung','Vorschlag','Testphase','Optional im Hauptnetz','Standard im Hauptnetz','Quellen','Kostenlos vergleichen','Teambericht anfragen','Die Stufen beschreiben veröffentlichte Belege und garantieren keine Sicherheit. Umfang und Veröffentlichungsdatum prüfen.','Anfrage ohne Zahlung.']
};
const site = 'https://lattivane.com';
function build(input='BTC,ETH,SOL'){
 const ids = input.toUpperCase().split(',').map(s=>s.trim());
 const rows = ids.map(id=>data.networks.find(n=>n.ticker===id));
 if(ids.length>10 || new Set(ids).size!==ids.length || rows.includes(undefined))
   throw Error('Select 1–10 distinct tickers in data/networks.json');
 const list=ids.join(',');
 const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const links=Object.keys(languages);
 const files={};
 let md='# LATTIVANE · Quantum Passport · '+data.snapshot.reviewed+'\n\n'+links.map(l=>'['+l.toUpperCase()+'](#'+l+')').join(' · ')+'\n';
 for(const lang of links){
   const [title,unknown,...labels]=languages[lang];
   const [sources,compare,request,note,terms]=labels.slice(4);
   const target=lang==='ru'?'ru':'en';
   const free=site+'/brief/'+target+'#list='+list;
   const team='https://lattivane-reports.neatbadge515.chatgpt.site/#lang='+target+'&plan=team&list='+list;
   const suffix=lang===target?'':' (EN)';
   md+='\n## '+lang+'\n\n### '+title+'\n\n'+note+'\n\n';
   let cards='';
   for(const n of rows){
     const stage=n.stage===null?unknown:labels[n.stage-1]||('Stage '+n.stage);
     const passport=site+'/authority/'+lang+'/'+n.ticker.toLowerCase()+'.html';
     const name=n.network+' ('+n.ticker+')';
     const refs=n.sources.map(s=>new URL(s).href);
     md+='- ['+name.replace(/[\\[\]]/g,'\\$&')+']('+passport+') — '+stage+' · '+sources+' '+refs.map((s,i)=>'['+(i+1)+'](<'+s+'>)').join(' ')+'\n';
     cards+='<article><small>QUANTUM PASSPORT</small><h2><a href="'+passport+'">'+esc(name)+' ↗</a></h2><strong>'+stage+'</strong><p>'+sources+' '+refs.map((s,i)=>'<a href="'+esc(s)+'">'+(i+1)+'</a>').join(' · ')+'</p></article>';
   }
   md+='\n['+compare+suffix+']('+free+') · ['+request+suffix+']('+team+') · '+terms+'\n';
   files[lang+'.html']=`<!doctype html><html lang="${lang}"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · ${list} · LATTIVANE</title>
<style>body{background:radial-gradient(ellipse at top right,#172e42,transparent 55%),#06090e;color:#edf5ff;font:17px/1.55 system-ui;max-width:1080px;margin:6vh auto;padding:0 5vw;min-height:94vh}a{color:#95e9ff;text-underline-offset:5px}nav,footer{display:flex;gap:20px;flex-wrap:wrap;align-items:center}nav b{margin-right:auto;letter-spacing:.18em}h1{font-size:clamp(32px,5vw,64px);line-height:1.1;max-width:18ch}section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:16px;margin:36px 0}article{border:1px solid #345067;border-radius:20px;padding:24px;overflow-wrap:anywhere}small,p{color:#aec1d3}footer a:first-child{background:#a3edff;color:#051020;padding:12px 20px;border-radius:30px;text-decoration:none}@media print{body,a,small,p{background:white;color:black}nav,footer{display:none}article{break-inside:avoid}}</style>
<nav><b><a href="${site}">LATTIVANE</a></b>${links.map(l=>'<a hreflang="'+l+'" href="'+l+'.html">'+l.toUpperCase()+'</a>').join('')}</nav>
<main><h1>${title}</h1><time>${data.snapshot.reviewed}</time><p>${note}</p><section>${cards}</section></main>
<footer><a href="${free}">${compare+suffix}</a><a href="${esc(team)}">${request+suffix}</a>${terms}</footer></html>`;
 }
 files['README.md']=md+'\n---\n\nBuild five printable HTML pages and this report offline with Node 20+ from the repository root. Run `node commercial/build.cjs output BTC,ETH,SOL` with a new directory and 1–10 distinct tickers. Review sources before distribution. The date comes from the dataset. Forms open separately and require manual submission.\n';
 return files;
}
if(require.main===module){
 const out=process.argv[2];
 if(!out) throw Error('Provide a new output directory');
 const files=build(process.argv[3]);
 fs.mkdirSync(out);
 for(const [name,body] of Object.entries(files)) fs.writeFileSync(require('node:path').join(out,name),body);
}
module.exports=build;


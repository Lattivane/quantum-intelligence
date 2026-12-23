/* LATTIVANE — evidence-first corporate pilot scoping; no cryptographic scan. */
(function(root, factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.LVPartner=factory()})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const SECTORS={
 bank:{en:'Bank / payment provider',ru:'Банк / платежный сервис',scope:['Payment API and vendor boundary','Границы платежного API и поставщика'],task:['Choose a public payment workflow and identify the transport, authorization and signing dependencies separately.','Выберите публичный платежный сценарий и разделите зависимости транспорта, авторизации и подписи.']},
 exchange:{en:'Exchange / custody',ru:'Биржа / кастодиальный сервис',scope:['Deposit, withdrawal and custody','Депозит, вывод и хранение'],task:['Map one publicly documented deposit or withdrawal workflow; separate custody and network signing.','Опишите один публично задокументированный сценарий депозита или вывода; отделите хранение от сетевой подписи.']},
 wallet:{en:'Wallet developer',ru:'Разработчик кошелька',scope:['Wallet signing and update path','Подпись кошелька и путь обновления'],task:['Choose one supported network and released wallet version. Check signing, application updates and recovery documentation separately.','Выберите одну поддерживаемую сеть и версию кошелька. Отдельно проверьте подпись, обновление приложения и восстановление.']},
 infra:{en:'Infrastructure / security vendor',ru:'Инфраструктура / сервис безопасности',scope:['API and integration boundary','Границы API и интеграции'],task:['Choose a public API or SDK example and separate transport negotiation from application-level signing.','Выберите публичный пример API или SDK; отделите согласование транспорта от подписи на уровне приложения.']}
};
const STANDARDS=[
 {id:'inventory',title:'NIST NCCoE migration project',url:'https://www.nccoe.nist.gov/applied-cryptography/migration-to-pqc',purpose:['Cryptographic inventory and risk-based migration planning','Инвентаризация криптографии и планирование перехода с учетом риска']},
 {id:'kem',title:'FIPS 203 · ML-KEM',url:'https://csrc.nist.gov/pubs/fips/203/final',purpose:['Key establishment, not a transaction signature','Согласование ключей, не подпись транзакций']},
 {id:'dsa',title:'FIPS 204 · ML-DSA',url:'https://csrc.nist.gov/pubs/fips/204/final',purpose:['Digital signatures; verify protocol and version compatibility','Цифровые подписи; проверяйте совместимость протокола и версии']},
 {id:'slh',title:'FIPS 205 · SLH-DSA',url:'https://csrc.nist.gov/pubs/fips/205/final',purpose:['Hash-based digital signatures; verify protocol and implementation scope','Цифровые подписи на основе хеширования; проверяйте область реализации и протокол']}
];
const ARTIFACTS=[
 {id:'inventory',name:['Public scope and cryptographic inventory','Публичная область и перечень криптографических зависимостей'],ask:['Record one service boundary, separate signatures and key establishment, and assign a reviewer.','Опишите область одного сервиса, разделите подписи и согласование ключей, назначьте проверяющего.'],stage:'days0'},
 {id:'version',name:['Public versioned specifications or supplier documents','Публичные версии спецификаций или документы поставщиков'],ask:['Record the exact product, version, environment, default versus optional settings and publication date.','Запишите продукт, версию, среду, настройки по умолчанию и опциональные настройки, дату публикации.'],stage:'days0'},
 {id:'test',name:['Published isolated interoperability test results','Опубликованные результаты изолированных тестов совместимости'],ask:['Define reproducible non-production test cases, compatibility and failure behavior; do not execute on customer systems.','Определите воспроизводимые тесты вне основной среды, совместимость и отказы; не запускайте на системах клиентов.'],stage:'days30'},
 {id:'rollback',name:['Public rollout and rollback criteria','Публичные условия внедрения и отката'],ask:['Agree on pilot exit, fallback and independent review criteria before production changes.','Согласуйте критерии завершения пилота, отката и независимой проверки до изменений основной среды.'],stage:'days60'}
];
const validURL=x=>{try{const u=new URL(x);return u.protocol==='https:'&&!u.username&&!u.password}catch{return false}};
function build(data, vendors, request){
 if(!data||data.schema!==1||!data.snapshot||!/^\d{4}-\d{2}-\d{2}$/.test(data.snapshot.reviewed)||!Array.isArray(data.networks)||!Array.isArray(vendors))throw Error('dataset');
 if(!request||!Object.hasOwn(SECTORS,request.sector)||!['en','ru'].includes(request.lang)||!Array.isArray(request.tickers))throw Error('request');
 const lang=request.lang,i=Number(lang==='ru'), S=SECTORS[request.sector];
 const tickers=[...new Set(request.tickers)];if(tickers.length<1||tickers.length>3||tickers.length!==request.tickers.length)throw Error('tickers');
 const networks=tickers.map(t=>{
 const n=data.networks.find(x=>x.ticker===t);if(!n||!(n.stage===null||Number.isInteger(n.stage)&&n.stage>=0&&n.stage<=4)||!Array.isArray(n.sources)||!n.sources.every(validURL))throw Error('network');
 return {ticker:n.ticker,network:n.network,stage:n.stage,scope:'transaction_authorization',sources:[...n.sources],question:n.question??null};
 });
 const v=request.vendor?vendors.find(x=>x.id===request.vendor):null;
 if(request.vendor&&(!v||!validURL(v.url)||!v.scope?.[lang]||!v.limit?.[lang]||!v.summary?.[lang]||!/^\d{4}-\d{2}-\d{2}$/.test(v.date)))throw Error('vendor');
 const vendor=v?{id:v.id,company:v.company,date:v.date,stage:v.stage,scope:v.scope[lang],summary:v.summary[lang],limit:v.limit[lang],url:v.url}:null;
 if(!Array.isArray(request.artifacts)||request.artifacts.length>ARTIFACTS.length||new Set(request.artifacts).size!==request.artifacts.length||request.artifacts.some(k=>!ARTIFACTS.some(a=>a.id===k)))throw Error('artifacts');
 const items=ARTIFACTS.map(a=>({id:a.id,title:a.name[i],reported:request.artifacts.includes(a.id),action:a.ask[i],phase:a.stage}));
 const phases=[
 {id:'days0',title:lang==='ru'?'0–30 дней · область и источники':'Days 0–30 · scope & evidence',actions:[S.task[i],...items.filter(a=>a.phase==='days0').map(a=>a.action)]},
 {id:'days30',title:lang==='ru'?'30–60 дней · изолированный пилот':'Days 30–60 · isolated pilot',actions:items.filter(a=>a.phase==='days30').map(a=>a.action)},
 {id:'days60',title:lang==='ru'?'60–90 дней · решение о продолжении':'Days 60–90 · review gate',actions:items.filter(a=>a.phase==='days60').map(a=>a.action)}
 ];
 return {schema:1,lang,sector:request.sector,sectorLabel:S[lang],scope:S.scope[i],networkReviewed:data.snapshot.reviewed,networks,vendor,items,phases,standards:STANDARDS.map(s=>({id:s.id,title:s.title,url:s.url,purpose:s.purpose[i]})),disclaimer:lang==='ru'?'План на основе публичных данных и самооценки. Не аудит, не сертификация, не подтверждение совместимости или защищенности. Никакие системы не сканируются. Сроки условные.':'Planning from public evidence and self-report. Not an audit, certification, compatibility or safety finding. No systems are scanned. Timelines are illustrative.'};
}
function markdown(x){
 const ru=x.lang==='ru',t=(a,b)=>ru?b:a,stage=s=>s===null?t('Unclassified','Недостаточно данных'):s===0?t('No initiative evidenced','Инициатива не подтверждена'):s===1?t('Proposal','Предложение'):s===2?t('Testing','Тестирование'):s===3?t('Mainnet option','Опция основной сети'):t('Mainnet default','По умолчанию в основной сети');
 let result=['# LATTIVANE · '+t('Pilot brief','План пилота'),'',x.sectorLabel+' — '+x.scope,x.disclaimer,'','## '+t('Network authorization evidence','Данные об авторизации транзакций')+' · '+x.networkReviewed];
 for(const n of x.networks)result.push('',n.ticker+' · '+n.network+' — '+stage(n.stage),...n.sources.map(u=>'- '+u),...(n.question?['Open question: '+n.question]:[]));
 result.push('','## '+t('Independent supplier disclosure','Отдельное заявление поставщика'));
 if(x.vendor)result.push(x.vendor.company+' · '+x.vendor.date+' · '+x.vendor.scope,x.vendor.summary,x.vendor.limit,x.vendor.url);
 else result.push(t('No supplier was selected; vendor evidence is not established.','Поставщик не выбран; свидетельства поставщика не определены.'));
 result.push('','## '+t('Evidence intake (not independently verified)','Сведения о материалах (независимо не проверены)'),...x.items.map(a=>'- '+(a.reported?t('[Reported] ','[По словам команды] '):t('[Missing/unknown] ','[Нет/неизвестно] '))+a.title),'','## '+t('Illustrative roadmap','Пример дорожной карты'));
 for(const phase of x.phases)result.push('',phase.title,...phase.actions.map(a=>'- '+a));
 result.push('','## '+t('Standards reference — not a compliance opinion','Справочник стандартов — не заключение о соответствии'),...x.standards.map(s=>'- '+s.title+' — '+s.purpose+' — '+s.url));
 return result.join('\n')+'\n';
}
return {SECTORS,STANDARDS,ARTIFACTS,build,markdown};
});

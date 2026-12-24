(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require('./core.js'));else root.LVFollowup=factory(root.LVPartner)})(typeof globalThis!=='undefined'?globalThis:this,function(p){'use strict';
const MAX_BYTES=262144;
const text=(v,n=1000)=>typeof v==='string'&&v.length>0&&v.length<=n;
const date=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!Number.isNaN(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
const stage=v=>v===null||(Number.isInteger(v)&&v>=0&&v<=4);
const url=v=>{try{const u=new URL(v);return text(v,2048)&&u.protocol==='https:'&&!u.username&&!u.password}catch{return false}};
const fail=()=>{throw Error('invalid pilot export')};
function validate(b){
 if(!b||b.schema!==1||!['en','ru'].includes(b.lang)||!Object.hasOwn(p.SECTORS,b.sector)||!date(b.networkReviewed)||!Array.isArray(b.networks)||b.networks.length<1||b.networks.length>3)fail();
 for(const n of b.networks)if(!n||!text(n.ticker,32)||!text(n.network,256)||!stage(n.stage)||n.scope!=='transaction_authorization'||!Array.isArray(n.sources)||n.sources.length>100||!n.sources.every(url)||!(n.question===null||text(n.question,3000)))fail();
 if(new Set(b.networks.map(n=>n.ticker)).size!==b.networks.length)fail();
 if(b.vendor!==null){const v=b.vendor;if(!v||!text(v.id,100)||!text(v.company,256)||!date(v.date)||!text(v.stage,40)||!text(v.scope,2000)||!text(v.summary,6000)||!text(v.limit,6000)||!url(v.url))fail()}
 if(!Array.isArray(b.items)||b.items.length!==p.ARTIFACTS.length||new Set(b.items.map(x=>x?.id)).size!==p.ARTIFACTS.length||!b.items.every(x=>x&&p.ARTIFACTS.some(a=>a.id===x.id)&&typeof x.reported==='boolean'))fail();
 return b;
}
function equalSet(a,b){return a.length===b.length&&a.every(x=>b.includes(x))&&b.every(x=>a.includes(x))}
function compare(saved,data,vendors){validate(saved);if(!data||data.schema!==1||!date(data.snapshot?.reviewed)||!Array.isArray(data.networks)||!Array.isArray(vendors))throw Error('dataset');
 const items=saved.networks.map(old=>{const n=data.networks.find(v=>v.ticker===old.ticker);if(!n)return {ticker:old.ticker,status:'unavailable',savedStage:old.stage,currentStage:null,fields:[],addedSources:0,removedSources:0};const cur=p.build(data,vendors,{lang:saved.lang,sector:saved.sector,tickers:[old.ticker],vendor:null,artifacts:[]}).networks[0];const fields=[];for(const k of ['network','stage','scope','question'])if(old[k]!==cur[k])fields.push(k);if(!equalSet(old.sources,cur.sources))fields.push('sources');return {ticker:old.ticker,status:fields.length?'different':'unchanged',savedStage:old.stage,currentStage:cur.stage,fields,addedSources:[...new Set(cur.sources)].filter(x=>!old.sources.includes(x)).length,removedSources:[...new Set(old.sources)].filter(x=>!cur.sources.includes(x)).length}});
 let vendor=null;if(saved.vendor){const old=saved.vendor,v=vendors.find(x=>x.id===old.id);if(!v){vendor={id:old.id,status:'unavailable',savedDate:old.date,currentDate:null,fields:[]}}else{const cur={company:v.company,date:v.date,stage:v.stage,scope:v.scope?.[saved.lang],summary:v.summary?.[saved.lang],limit:v.limit?.[saved.lang],url:v.url};if(!date(cur.date)||!url(cur.url)||!['company','stage','scope','summary','limit'].every(k=>text(cur[k],6000)))throw Error('dataset');const fields=Object.keys(cur).filter(k=>cur[k]!==old[k]);vendor={id:old.id,status:fields.length?'different':'unchanged',savedDate:old.date,currentDate:cur.date,fields}}}
 return {schema:1,kind:'lattivane-pilot-comparison',savedRecordUnverified:true,savedReviewed:saved.networkReviewed,currentReviewed:data.snapshot.reviewed,chronology:saved.networkReviewed>data.snapshot.reviewed?'saved_date_later':'normal',sector:saved.sector,networks:items,vendor,savedReportedArtifacts:saved.items.filter(x=>x.reported).map(x=>x.id),disclaimer:'Comparison of a user-supplied local file with published records, not validation of the saved file, evidence of actual changes, security assessment or compatibility certification.'};
}
function parse(input){if(typeof input!=='string'||new TextEncoder().encode(input).length>MAX_BYTES)fail();return validate(JSON.parse(input))}
return {MAX_BYTES,parse,compare};});

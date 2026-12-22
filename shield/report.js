'use strict';
// node shield/report.js run1.csv run2.csv > summary.csv
// Use disjoint sessions with the same A/B texts and questions. Never combine cumulative exports.
function shieldSummary(files){
 const header='version,sessions,source_errors,secret_errors,release_errors';
 const totals=[[0,0,0,0],[0,0,0,0]];
 if(!files.length || files.length>100)throw Error('Choose 1–100 exports');
 for(const file of files){
  const rows=file.trim().split(/\r?\n/);
  if(file.length>1024 || rows.length!==3 || rows[0]!==header)throw Error('Invalid Shield export');
  totals.forEach((sum,i)=>{
   const cells=rows[i+1].split(',');
   if(cells.shift()!=='AB'[i] || cells.length!==4 || !cells.every(x=>/^(0|[1-9]\d{0,8})$/.test(x)))throw Error('Invalid counts');
   cells.forEach((x,j)=>{
    if(+x>+cells[0])throw Error('Errors exceed sessions');
    sum[j]+=Number(x);
   });
  });
 }
 const lines=['question,A_errors,A_sessions,A_percent,B_errors,B_sessions,B_percent,B_minus_A_pp'];
 const metrics=['source','secret','release'].map((name,i)=>{
  const rates=totals.map(row=>row[0]?100*row[i+1]/row[0]:null);
  const delta=rates.includes(null)?null:rates[1]-rates[0];
  const fmt=x=>x===null?'':x.toFixed(2);
  lines.push([name,...totals.flatMap((row,k)=>[row[i+1],row[0],fmt(rates[k])]),fmt(delta)].join(','));
  return [...rates,delta].map(fmt);
 });
 return {totals,metrics,csv:lines.join('\r\n')};
}
if(typeof module!=='undefined' && module.exports){
 module.exports=shieldSummary;
 if(require.main===module)console.log(shieldSummary(process.argv.slice(2).map(p=>require('node:fs').readFileSync(p,'utf8'))).csv);
}


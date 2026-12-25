const test=require('node:test'), assert=require('node:assert/strict');
const build=require('./build.cjs');
for(const lang of ['en','ru','es','tr','de']) test(lang+' report',()=>{
 const html=build()[lang+'.html'];
 assert.ok(html.includes('/authority/'+lang+'/btc.html'));
 assert.ok(html.includes('plan=team&amp;list=BTC,ETH,SOL'));
 assert.equal(html.match(/<article>/g).length,3);
 assert.ok(html.includes(require('../data/networks.json').snapshot.reviewed));
});
test('reject invalid selections',()=>{
 for(const x of ['', 'BTC,btc','<b>','BTC,','BTC,ETH,SOL,A,ACA,NEAR,QRL,SUI,ADA,BNB,ATOM']) assert.throws(()=>build(x));
});
test('unclassified stays distinct',()=>assert.ok(build('a')['ru.html'].includes('Нет оценки')));
test('all records render in batches',()=>{
 const rows=require('../data/networks.json').networks;
 for(let i=0;i<rows.length;i+=10) assert.ok(build(rows.slice(i,i+10).map(n=>n.ticker).join(','))['README.md']);
});

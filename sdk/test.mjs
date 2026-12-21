import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createIndex} from './lattivane.mjs';
const doc = JSON.parse(readFileSync(new URL('../data/networks.json', import.meta.url), 'utf8'));
const index = createIndex(doc);
assert.equal(index.pending().length, doc.snapshot.total - doc.snapshot.classified);
assert.equal(index.mainnet().length, doc.snapshot.mainnet);
assert.equal(index.find(' missing! '), null);
assert.equal(index.find(doc.networks[0].ticker.toLowerCase()), doc.networks[0]);
doc.networks[0].stage = 0;
assert.ok(!createIndex(doc).pending().includes(doc.networks[0]));
doc.networks[0].stage = 5;
assert.throws(() => createIndex(doc), /stage/);
doc.networks.push(doc.networks[0]);
assert.throws(() => createIndex(doc), /duplicate/);

import {profile, changes} from './global.mjs';
const record = profile({ticker:'TEST',schema:1,timeline:[
  {tracked:false,stage:null},{tracked:true,stage:null},{tracked:true,stage:0},{tracked:true,stage:0}
]},' test ');
assert.equal(changes(record).length,2);
assert.throws(()=>profile(record,'../TEST'));

import {directory} from '../plus/sdk.mjs';
const demo = directory({schema:1,records:[{slug:'abc'},{slug:'new',candidate:true}]});
assert.equal(demo.find(' Abc ').slug,'abc');
assert.equal(demo.candidates().length,1);
assert.equal(demo.compare(['new','abc']).length,2);
assert.throws(()=>demo.compare(['abc','abc']));
assert.throws(()=>demo.compare(Array.from({length:11},(_,i)=>String(i))));
assert.throws(()=>demo.compare(['missing']));

import {execFileSync} from 'node:child_process';
execFileSync(process.execPath,['--input-type=module','--check'],{input:readFileSync(new URL('../plus/app.js',import.meta.url))});

import {passports} from '../authority/sdk.mjs';
const catalog = passports({schema:1,records:[{id:'LV-BTC',rank:4,name:'Bitcoin',symbol:'BTC'},{id:'LV-X',rank:null,name:'Example',symbol:'BTC'}]});
assert.equal(catalog.get(' lv-btc ').name,'Bitcoin');
assert.equal(catalog.find('BTC').length,2);
assert.equal(catalog.ranked().length,1);
assert.throws(()=>passports({schema:1,records:[{id:'LV-X'},{id:'LV-X'}]}));
for(const file of ['ui.js','embed.js'])execFileSync(process.execPath,['--check',new URL('../authority/'+file,import.meta.url).pathname]);

const shared = directory({schema:1,records:[{slug:'btc',passport_id:'LV-BTC'},{slug:'eip155-2741',passport_id:'LV-EIP155-2741'}]});
assert.equal(shared.byPassport(' lv-eip155-2741 ').slug,'eip155-2741');
assert.deepEqual(shared.selection('BTC,eip155-2741'),['btc','eip155-2741']);
for(const text of ['btc,BTC','btc,unknown','','btc,','<img>'])assert.equal(shared.selection(text),null);

execFileSync(process.execPath,['--check',new URL('../review-lab/review.js',import.meta.url).pathname]);

await import('../growth/test.mjs');
execFileSync(process.execPath,['--check',new URL('../growth/ui.js',import.meta.url).pathname]);

execFileSync(process.execPath,[new URL('../ecosystem/test.cjs',import.meta.url).pathname]);
execFileSync(process.execPath,['--check',new URL('../ecosystem/app.js',import.meta.url).pathname]);

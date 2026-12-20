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

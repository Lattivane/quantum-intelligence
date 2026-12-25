const {test}=require('node:test'),assert=require('node:assert/strict'),p=require('./core.js'),cli=require('./check.cjs');
const record=(ticker,stage)=>({ticker,network:ticker+' chain',stage,sources:['https://example.org/'+ticker],question:null});
const fixture=(records=[record('BTC',1),record('SOL',2)],reviewed='2026-12-18')=>{const classified=records.filter(n=>n.stage!==null).length,mainnet=records.filter(n=>n.stage>=3).length;return {schema:1,snapshot:{reviewed,file:reviewed+'.csv',total:records.length,classified,mainnet,percent:classified?Math.round(1000*mainnet/classified)/10:0},networks:records}};
test('matching data ignores ticker row order but not source order',()=>{const a=fixture(),b=fixture(structuredClone(a.networks).reverse());assert.equal(p.compare(a,b).status,'match');b.networks[0].sources.push('https://example.org/extra');assert.deepEqual(p.compare(a,b).rows.find(n=>n.ticker==='SOL').fields,['sources'])});
test('different dates alone never imply a safety change',()=>{const a=fixture(),b=fixture(a.networks,'2026-12-19'),r=p.compare(a,b);assert.equal(r.status,'different');assert.equal(r.counts.match,2);assert.deepEqual(r.metadataDifferences,['reviewed','file']);});
test('missing ticker and null stage are distinct',()=>{const r=p.compare(fixture([record('BTC',null),record('ETH',3)]),fixture([record('BTC',null),record('SOL',4)]));assert.equal(r.counts.match,1);assert.equal(r.counts.site_only,1);assert.equal(r.counts.reference_only,1);assert.equal(r.rows[0].siteStage,null)});
test('stage, question and URL changes identified separately',()=>{const a=fixture(),b=fixture([record('BTC',2),record('SOL',2)]);b.networks[0].question='Which scope?';b.networks[0].sources=['https://example.org/new'];assert.deepEqual(p.compare(a,b).rows[0].fields,['stage','sources','question'])});
test('rejects malformed or ambiguous inputs',()=>{for(const change of [a=>a.schema=2,a=>a.snapshot.total=3,a=>a.snapshot.percent=50,a=>a.snapshot.reviewed='2026-02-30',a=>a.networks[1].ticker='BTC',a=>a.networks[0].stage=7,a=>a.networks[0].sources=['http://example.org'],a=>a.networks[0].extra='unknown']){let a=fixture();change(a);assert.throws(()=>p.validate(a))}});
test('CLI permits only fixed public origins or explicit local files',()=>{assert.equal(cli.parse([]).ref,'main');assert.equal(cli.parse(['--ref','a'.repeat(40)]).ref,'a'.repeat(40));assert.deepEqual(cli.parse(['--offline','one','two']).paths,['one','two']);for(const args of [['--ref','https://evil.example'],['--ref','main/../../'],['--offline','one'],['--url','https://example.org']])assert.throws(()=>cli.parse(args))});

const fs = require('node:fs');
const path = require('node:path');
const {spawnSync} = require('node:child_process');

function offline(t, input) {
  const dir = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'lv-check-'));
  t.after(() => fs.rmSync(dir, {recursive:true, force:true}));
  fs.writeFileSync(path.join(dir, 'reference.json'), JSON.stringify(fixture()));
  if (input !== undefined) fs.writeFileSync(path.join(dir, 'site.json'), input);
  const result = spawnSync(process.execPath, [
    path.join(__dirname, 'check.cjs'), '--offline', 'site.json', 'reference.json'
  ], {cwd:dir, encoding:'utf8', timeout:10000});
  assert.ifError(result.error);
  return result;
}

test('offline CLI emits a machine-readable match and labels provenance', t => {
  const r = offline(t, JSON.stringify(fixture()));
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stderr, '');
  const report = JSON.parse(r.stdout);
  assert.equal(report.status, 'match');
  assert.equal(report.counts.match, 2);
  assert.match(report.reference, /unverified provenance/);
});

test('offline CLI preserves the difference report on exit 2', t => {
  const changed = fixture();
  changed.networks[0].stage = 2;
  const r = offline(t, JSON.stringify(changed));
  assert.equal(r.status, 2, r.stderr);
  const report = JSON.parse(r.stdout);
  assert.equal(report.status, 'different');
  assert.deepEqual(report.rows.find(row => row.ticker === 'BTC').fields, ['stage']);
});

for (const [label, input] of [
  ['missing file', undefined], ['broken JSON', '{'], ['wrong schema', '{}'],
  ['oversized valid JSON', JSON.stringify(fixture()).padEnd(4 * 1024 * 1024 + 1)]
]) {
  test('offline CLI returns 1 without a report for ' + label, t => {
    const r = offline(t, input);
    assert.equal(r.status, 1);
    assert.equal(r.stdout, '');
    assert.match(r.stderr, /Comparison not completed/);
  });
}

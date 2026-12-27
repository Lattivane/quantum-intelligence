// Build into a new directory only. Never write to an existing site root.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {generate}=require('./build.cjs');
const {out}=generate(require('../data/networks.json'));
assert.deepEqual(JSON.parse(out['api/v1/index.json']),require('./api/v1/index.json'));
out['widget.mjs']=fs.readFileSync(path.join(__dirname,'widget.mjs'),'utf8');
out['index.html']=out['en.html'];
for(const [key,body] of Object.entries(out)){
 assert(body.trim() && (!key.endsWith('.html') || !body.includes('undefined')),key);
 if(!key.endsWith('.html'))continue;
 for(const [,url] of body.matchAll(/(?:href|src)="([^"]+)"/g)){
 if(url.startsWith('/')||url.startsWith('https:')||url.startsWith('#'))continue;
 const target=path.posix.join(path.posix.dirname(key),url);
 assert(Object.hasOwn(out,target),key+' -> '+target);
 }
}
const root=process.argv[2];
if(!root)throw Error('Pass a fresh destination ending in breakthrough');
assert.equal(path.basename(root),'breakthrough');
fs.mkdirSync(root);
for(const [key,body] of Object.entries(out)){
 const dst=path.join(root,key);
 fs.mkdirSync(path.dirname(dst),{recursive:true});
 fs.writeFileSync(dst,body,{flag:'wx'});
}
console.log(Object.keys(out).length+' static files ready');

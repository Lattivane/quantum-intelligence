const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
for(const lang of ['ru','en']){
 const nodes={}
 const el=id=>nodes[id]??={}
 const doc={documentElement:{lang},getElementById:el}
 el('role').value='example'
 el('choice').selectedOptions=[{value:'FREE',textContent:'sample',dataset:{info:'free'}}]
 vm.runInNewContext(fs.readFileSync(__dirname+'/brief.js','utf8'),{document:doc})
 for(const value of ['FREE','BRIEF','TEAM','PRO','API','ENTERPRISE','RESEARCH','PARTNER']){
  for(const role of ['bank','exchange','developer']){
   el('role').value=role
   el('choice').selectedOptions[0].value=value
   el('choice').onchange()
   assert(el('reply').value.startsWith(value+' — '))
   assert(el('reply').value.endsWith(role))
   assert.equal(el('question').textContent,role)
  }
 }
}
console.log('48 combinations passed')

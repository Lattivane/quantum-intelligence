'use strict';
const assert=require('node:assert/strict');
const check=require('./check.js');
const examples=[
 ['','empty'],['Hi','unknown'],['Quantum research','unknown'],['Введите фразу восстановления','high'],
 ['Never share your recovery phrase','review'],['Не сообщайте фразу восстановления','review'],
 ['Enter your seed phrase','high'],['Enter your seed\u200b phrase','high'],
 ['Install immediately','high'],['Срочно перейдите по ссылке','high'],['Pay a fee within 2 hours','high'],
 ['https://example.invalid','review'],['QR-код','review'],['Connect wallet immediately','high']
];
for(const [input,level] of examples){
 const actual=check(input);
 assert.equal(actual.level,level,input);
 assert.deepEqual(Object.keys(actual),['level','flags']);
}
console.log(examples.length+' rule checks passed');

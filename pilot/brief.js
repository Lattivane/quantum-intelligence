'use strict'
const el=id=>document.getElementById(id)
const ru=document.documentElement.lang==='ru'
function render(){
 const role=el('role'),choice=el('choice').selectedOptions[0]
 el('question').textContent=role.value
 el('info').textContent=choice.dataset.info
 el('reply').value=choice.value+' — '+choice.textContent+'\n'+(ru?'Вопрос для проверки':'Review question')+' — '+role.value
 el('result').textContent=''
}
el('choice').onchange=el('role').onchange=render
el('print').onclick=()=>window.print()
el('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(el('reply').value);el('result').textContent=ru?'Скопировано':'Copied'}
 catch{el('reply').select();el('result').textContent=ru?'Скопируйте выделенный текст':'Copy the selected text'}
}
render()

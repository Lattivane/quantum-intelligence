const by=id=>document.getElementById(id);
const ru=document.documentElement.lang==='ru';
const toggle=by('motion-gri');
toggle.onclick=()=>{
 const stop=by('orb').classList.toggle('still');
 toggle.setAttribute('aria-pressed',String(stop));
 toggle.textContent=ru?(stop?'Продолжить':'Пауза'):(stop?'Resume':'Pause');
};
if(matchMedia('(prefers-reduced-motion: reduce)').matches)toggle.hidden=true;
const age=Math.floor((Date.now()-Date.parse(by('date').dateTime+'T00:00:00Z'))/86400000);
if(age>=30)by('due').hidden=false;
if(by('query')){
 const tiles=[...document.querySelectorAll('.tile')];
 function filter(){
  let count=0;
  for(const a of tiles){
   a.hidden=!(a.dataset.key.includes(by('query').value.toLowerCase().trim())&&(!by('stage').value||a.dataset.stage===by('stage').value));
   if(!a.hidden)count++;
  }
  by('count').textContent=count+' / '+tiles.length;
 }
 by('query').oninput=by('stage').onchange=filter;filter();
}
for(const button of document.querySelectorAll('.trail button')){
 button.onclick=()=>{
  for(const b of document.querySelectorAll('.trail button'))b.setAttribute('aria-pressed',String(b===button));
  by('detail').textContent=button.title;
 };
}

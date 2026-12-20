const el=id=>document.getElementById(id);
for(const a of document.querySelectorAll('[data-copy]'))a.onclick=async()=>{
 const input=el(a.dataset.copy);input.select();
 try{await navigator.clipboard.writeText(input.value);a.textContent='✓'}catch{input.focus()}
};
if(el('cards')){
 const cards=[...el('cards').children];
 function update(){
  const q=el('query').value.toLowerCase().trim(),f=el('filter').value;
  let n=0;
  for(const a of cards){
   a.hidden=!(a.dataset.key.includes(q)&&(f==='all'||a.dataset.group===f||f==='rank'&&a.hasAttribute('data-rank')));
   if(!a.hidden)n++;
  }
  el('count').textContent=n+' / '+cards.length;
 }
 el('query').oninput=el('filter').onchange=update;
 if(location.hash==='#rank'){el('filter').value='rank';el('query').scrollIntoView()}
 update();
}
if(el('channel')){
 const ru=document.documentElement.lang==='ru';
 fetch(ru?'/ru-weekly.xml':'/weekly.xml',{cache:'no-cache'}).then(r=>r.text()).then(xml=>{
 const item=new DOMParser().parseFromString(xml,'application/xml').querySelector('item');
 if(!item)return;
 el('channel').textContent=item.querySelector('title').textContent;
 el('summary').textContent=item.querySelector('description').textContent.slice(0,800);
 }).catch(()=>{});
}

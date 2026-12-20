// Add keyboard rotation without replacing the lab's pointer controls.
for(const id of ['core-canvas','globe-canvas']){
 const c=document.getElementById(id);
 if(!c)continue;
 c.tabIndex=0;
 c.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight ArrowDown ArrowUp');
 c.title='Arrow keys to rotate · Стрелки для поворота';
 c.setAttribute('aria-label',(c.getAttribute('aria-label')||'3D')+'. '+c.title);
 c.addEventListener('keydown',e=>{
  const delta={ArrowLeft:[-18,0],ArrowRight:[18,0],ArrowUp:[0,-18],ArrowDown:[0,18]}[e.key];
  if(!delta||e.altKey||e.ctrlKey||e.metaKey)return;
  e.preventDefault();
  for(const [type,x,y] of [['pointerdown',0,0],['pointermove',...delta],['pointerup',...delta]])
   c.dispatchEvent(new PointerEvent(type,{pointerId:10001,clientX:x,clientY:y}));
 });
}

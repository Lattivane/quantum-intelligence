// A direct-link fallback remains visible if the host disallows frames.
(()=>{
 const s=document.currentScript,id=s.dataset.passport,lang=s.dataset.lang||'en';
 if(!/^[a-z0-9-]+$/.test(id)||!['en','ru','tr','es','de'].includes(lang))return;
 const frame=document.createElement('iframe');
 frame.title='LATTIVANE Quantum Passport';frame.loading='lazy';
 frame.referrerPolicy='no-referrer';frame.width='100%';frame.height='370';
 frame.src='https://lattivane.com/authority/'+lang+'/card-'+id+'.html';
 s.after(frame);
})();

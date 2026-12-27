// Self-host next to api/v1/index.json. No third-party requests on render.
let snapshot;
class QuantumPassport extends HTMLElement {
 static observedAttributes=['symbol','lang'];
 connectedCallback(){this.render()}
 attributeChangedCallback(){if(this.isConnected)this.render()}
 async render(){
   const ticket=this.ticket=(this.ticket||0)+1;
   const root=this.shadowRoot||this.attachShadow({mode:'open'});
   const ru=this.lang==='ru', symbol=(this.getAttribute('symbol')||'').trim().toUpperCase();
   root.textContent=ru?'Загрузка…':'Loading…';
   try{
     snapshot??=fetch(new URL('./api/v1/index.json',import.meta.url),{credentials:'omit',referrerPolicy:'no-referrer'}).then(r=>{
       if(!r.ok)throw Error();
       return r.json();
     }).catch(e=>{snapshot=undefined;throw e});
     const data=await snapshot;
     if(ticket!==this.ticket)return;
     const n=data.records.find(x=>x.ticker===symbol);
     if(data.schema!==1||!n||!(/^[A-Z0-9-]+$/).test(symbol))throw Error();
     const card=document.createElement('article');
     card.style.cssText='background:#07111c;color:#dce8f2;padding:1.2rem;border:1px solid #346080;border-radius:16px;font:15px/1.6 system-ui;overflow-wrap:anywhere';
     const link=document.createElement('a');
     link.href='https://lattivane.com/authority/'+(ru?'ru':'en')+'/'+symbol.toLowerCase()+'.html';
     link.textContent=n.network+' ↗';
     link.style.cssText='display:block;font-size:1.45em;color:#92e1ff';
     link.rel='noopener noreferrer';link.target='_blank';
     const names=ru?['Этап 0','Предложение','Тестирование','Опция в основной сети','По умолчанию в основной сети']:['Stage 0','Proposal','Testing','Mainnet option','Mainnet default'];
     card.append('LATTIVANE · '+data.reviewed,link,names[n.stage]??(ru?'Нет оценки':'Unclassified'),document.createElement('br'),ru?'Без сертификации безопасности':'No security certification');
     root.replaceChildren(card);
   }catch{if(ticket===this.ticket)root.textContent=ru?'Паспорт недоступен':'Passport unavailable'}
 }
}
if(!customElements.get('quantum-passport'))customElements.define('quantum-passport',QuantumPassport);
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const data=JSON.parse(readFileSync(new URL('./api/v1/index.json',import.meta.url)));
test('offline widget renders local records and handles unknown symbols',async()=>{
 let Widget,calls=0;
 globalThis.HTMLElement=class{getAttribute(){return this.symbol} attachShadow(){return this.shadowRoot={replaceChildren:n=>this.card=n}}};
 globalThis.customElements={get:()=>undefined,define:(_,cls)=>Widget=cls};
 globalThis.document={createElement:()=>({style:{},append(...children){this.children=children}})};
 globalThis.fetch=async url=>{
   assert.equal(url.href,new URL('./api/v1/index.json',import.meta.url).href);
   calls++;return {ok:true,json:async()=>data};
 };
 await import('./widget.mjs');
 const el=new Widget();el.lang='ru';el.symbol='btc';await el.render();
 assert.equal(el.card.children[1].href,'https://lattivane.com/authority/ru/btc.html');
 el.lang='en';el.symbol='A';await el.render();
 assert.equal(el.card.children[2],'Unclassified');
 el.symbol='?';await el.render();assert.equal(el.shadowRoot.textContent,'Passport unavailable');
 assert.equal(calls,1);
});
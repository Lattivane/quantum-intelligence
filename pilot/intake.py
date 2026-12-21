from pathlib import Path
import sys
root=Path(sys.argv[1])
form='https://lattivane-reports.neatbadge515.chatgpt.site/'
labels={'en':'Request a custom report','ru':'Запросить отчёт','fr':'Demander un rapport · EN','es':'Solicitar un informe · EN','pt':'Solicitar um relatório · EN','de':'Bericht anfragen · EN','tr':'Rapor talep et · EN','ar':'اطلب تقريراً · EN'}
def insert(p,marker,html):
 s=p.read_text()
 assert marker in s,p
 if form not in s:p.write_text(s.replace(marker,html+marker,1))
for k,label in labels.items():
 l='ru' if k=='ru' else 'en'
 a=f'<a rel="noreferrer" href="{form}#lang={l}">{label} ↗</a>'
 insert(root/'visibility'/(k+'.html'),'<nav id="editions"',f'<section>{a}</section>')
 if k!=l:continue
 intro='Индивидуальный обзор до 3 сетей — $49. Командный до 10 сетей — $299. Цены ориентировочные. Для заявки не нужен GitHub. Оплата не взимается.' if l=='ru' else 'Individual review for up to 3 networks · $49. Team review for up to 10 · $299. Indicative prices. No GitHub account or payment required.'
 box=f'<section class="screen"><small>LATTIVANE / RESEARCH</small><p>{intro}</p>{a}</section>'
 insert(root/'brief'/(l+'.html'),'<section class="screen" id="interest">',box.replace('<a rel=', '<a id="inquiry" rel='))
 insert(root/'international'/(l+'.html'),'</main>',box)
 insert(root/'adoption'/(l+'.html'),'<footer>',box)
 insert(root/('ru.html' if l=='ru' else 'index.html'),f'<a href="/brief/{l}">',a)
p=root/'brief/custom.js'
s=p.read_text()
if "by('inquiry')" not in s:
 p.write_text(s.replace("  by('otherLang').hash=hash","  by('otherLang').hash=hash\n  if(by('inquiry'))by('inquiry').hash='lang='+(en?'en':'ru')+'&list='+[...chosen].join(',')"))

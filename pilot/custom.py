from pathlib import Path
from html import escape as h
import json,sys,shutil
root=Path(sys.argv[1])
out=root/'brief'
shutil.copy(Path(__file__).with_name('custom.js'),out)
rows=json.loads((root/'visibility/snapshot.json').read_text())['records']
assert len(rows)==len(set(r['ticker'] for r in rows))==100
for lang in ['en','ru']:
 def t(a,b):return b if lang=='ru' else a
 p=out/(lang+'.html')
 s=p.read_text()
 if 'id="catalog"' in s:continue
 options=cards=''
 stages=t(['Unclassified','Proposal','Test deployment','Mainnet option','Mainnet default'],['Нет классификации','Предложение','Тестовое внедрение','Опция основной сети','По умолчанию в основной сети'])
 for row in rows:
  k=h(row['ticker']);name=h(row['network']);stage=stages[row['stage'] or 0]
  options+=f'<option value="{k}">{k} · {name}</option>'
  e=row['editorial']
  note=h(e[lang]) if e else t('No editorial note. Check the original documentation for the specific product and release.','Нет редакционной заметки. Уточните продукт и версию в исходной документации.')
  urls=list(dict.fromkeys(([e['url']] if e else [])+row['sources']))
  assert all(u.startswith('https://') for u in urls)
  source=' · '.join(f'<a class="source" href="{h(u)}">{t("Source","Источник")} {i+1} ↗</a>' for i,u in enumerate(urls))
  if e:source+=' · '+h(e['reviewed'])+' / '+h(e['section'])
  cards+=f'<article data-key="{k}"><div><small>{k} / {stage}</small><h3>{name}</h3><p>{note}</p>{source}</div></article>'
 controls=f'''<div class="screen" id="controls" hidden><label>{t('Select up to 20 networks','Выберите до 20 сетей')}<select id="network">{options}</select></label>
 <button id="addNetwork">{t('Add network','Добавить сеть')}</button> <button id="defaults">{t('Restore example','Вернуть пример')}</button>
 <p><a id="goList">{t('Open in watchlist','Открыть в списке наблюдения')} ↗</a></p>
 <button id="shareBrief">{t('Copy report link','Скопировать ссылку на отчёт')}</button><output id="shareStatus"></output>
 <p>{t('The link includes only tickers and team role. It does not include your survey response.','В ссылке только тикеры и роль команды. Ответ на опрос не передаётся.')}</p></div>'''
 s=s.replace('<section><h2>',f'<section>{controls}<h2 id="heading">',1).replace('SOL</h2><p>','SOL</h2><p id="sample">',1)
 s=s.replace('</p><article>', '</p><div id="entries"><article>',1).replace('</article>\n<p>', '</article></div>\n<p>',1)
 assert 'id="entries"' in s and '</article></div>' in s
 s=s.replace('<a href="https://lattivane.com/brief/','<a id="otherLang" href="https://lattivane.com/brief/',1)
 s=s.replace('</body>',f'<template id="catalog">{cards}</template><script src="custom.js" defer></script></body>')
 p.write_text(s)
 a=root/'adoption'/(lang+'.html')
 html=a.read_text()
 if 'id="printBrief"' not in html:
  start=html.index('<a download="pilot.txt"')
  a.write_text(html[:start]+f'<a id="printBrief" href="/brief/{lang}">{t("Printable brief","Отчёт для печати")} ↗</a> · '+html[start:])
a=root/'adoption/app.js'
s=a.read_text()
if 'printBrief' not in s:
 anchor="  $('lang').href="
 assert anchor in s
 a.write_text(s.replace(anchor,"  const printLink=$('printBrief')\n  if(printLink){printLink.hidden=!chosen.size;printLink.href='/brief/'+lang+'#list='+[...chosen].join(',')+'&role='+$('role').selectedIndex}\n"+anchor))

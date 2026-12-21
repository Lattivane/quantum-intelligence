import json,sys,shutil
from pathlib import Path
from collections import Counter
import xml.etree.ElementTree as ET
root=Path(sys.argv[1])
out=root/'visibility'
out.mkdir(exist_ok=True)
src=Path(__file__).parent
shutil.copy(src/'metrics.js',out)
data=json.loads((root/'growth/v1/index.json').read_text())
rows=data['records']
assert len({r['ticker'] for r in rows})==len(rows)==100
assert Counter(r['stage'] for r in rows)=={None:47,1:41,2:6,3:5,4:1}
assert sum(len(r['sources'])>1 and r['stage']==None for r in rows)==43
assert data['snapshot']=='2026-12-18'
(out/'snapshot.json').write_text(json.dumps(data,ensure_ascii=False))
gh='https://github.com/Lattivane/quantum-intelligence'
base='https://lattivane.com/visibility/'
for lang in ['en','ru']:
 def t(a,b):return b if lang=='ru' else a
 other=t('ru','en')
 pre=t('','ru-')
 title=t('100 blockchains and the limits of public evidence','100 блокчейнов и границы публичных данных')
 desc=t('43 of 47 unclassified networks have multiple source links. See how to reproduce the count and review one record.','Для 43 из 47 сетей без классификации есть несколько ссылок. Проверьте подсчёт и разберите одну запись.')
 labels=t(['Unclassified','Proposal','Test deployment','Mainnet option','Mainnet default'],['Нет классификации','Предложение','Тестовое внедрение','Опция основной сети','По умолчанию в основной сети'])
 bars=''.join(f'<div><b>{n}</b> {label}<meter aria-label="{label}" min="0" max="100" value="{n}"></meter></div>' for label,n in zip(labels,[47,41,6,5,1]))
 html=f'''<!doctype html><html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{title} · LATTIVANE</title><meta name="description" content="{desc}"><meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><link rel="canonical" href="{base}{lang}.html"><link rel="alternate" hreflang="en" href="{base}en.html"><link rel="alternate" hreflang="ru" href="{base}ru.html"><link rel="alternate" type="application/rss+xml" href="/{pre}weekly.xml"><link rel="stylesheet" href="/adoption/style.css"><style>meter{{display:block;width:100%;height:18px;margin:2px 0 14px}}b{{color:#80eadc}}h1{{font-size:clamp(34px,6vw,65px)}}a{{overflow-wrap:anywhere}}section a{{display:inline-block;padding:8px 0}}</style><script defer src="metrics.js"></script></head><body>
<main><nav><a href="/{pre+'index.html' if not pre else 'ru.html'}">◈ LATTIVANE</a><a href="/{pre}weekly.xml">RSS</a><a href="{other}.html">{other.upper()}</a></nav>
<header><small>FIELD NOTES / 2026-12-21</small><h1>{title}</h1><p>{desc}</p><a href="/adoption/{lang}.html#list=BTC,ETH,SOL">{t('Try a three-network watchlist','Открыть список из трёх сетей')} ↗</a></header>
<section><small>01 / 2026-12-18</small><h2>{t('What the catalog documents','Что отражено в каталоге')}</h2>{bars}
<p>{t('A proposal and a production rollout answer different questions. Among 100 catalog entries, 41 describe proposals and six describe testing. Only six carry either mainnet label. These are editorial labels for this sample, not a measure of network security or a market estimate.','В 41 записи из 100 описаны предложения, в шести — тестирование. Ещё шесть получили одну из двух отметок основной сети. Классификация отражает документацию этой выборки. По ней нельзя судить о безопасности сетей или рынке в целом.')}</p>
<p>{t('Count records with a null stage and more than one source URL. That gives 43 of 47. Two links can repeat one claim. For example, the Vaulta entry points to general documentation and does not establish a deployment. Missing classification is an open question.','Отберите записи с пустым этапом и несколькими ссылками. Получится 43 из 47. Две ссылки могут повторять одно утверждение. Например, общая документация Vaulta не подтверждает внедрение. Для классификации нужны дополнительные сведения.')}</p>
<a href="snapshot.json">JSON ↓</a> · <a href="/{pre}global.html">{t('Weekly review','Еженедельный обзор')} ↗</a></section>
<section><small>02 / OPEN REVIEW</small><h2>{t('Reproduce the result','Повторите подсчёт')}</h2><pre>const data = await fetch(
  'https://lattivane.com/visibility/snapshot.json'
).then(r => r.json())
console.log(data.records.filter(
  x => x.stage === null &amp;&amp; x.sources.length > 1
).length)</pre>
<a href="/international/clients.zip">Python + JavaScript SDK ↓</a> · <a href="{gh}/issues/8">{t('Test with another developer','Проверить с другим разработчиком')}</a></section>
<section><small>03 / FREE PILOT</small><h2>{t('One team, one week','Одна команда, одна неделя')}</h2><p>{t('Choose up to five networks and export a brief. Ask a second reviewer to trace one statement to its source. In seven days, share one missing reference or a step that saved time. Use only public information.','Выберите до пяти сетей и выгрузите отчёт. Попросите коллегу сверить одно утверждение с источником. Через семь дней укажите недостающую ссылку или шаг, который сэкономил время. Используйте только публичные сведения.')}</p>
<a href="/international/{lang}.html">{t('Generate a brief','Создать отчёт')}</a> · <a href="{gh}/issues/6">{t('Join the pilot','Участвовать')}</a></section>
<section><h2>{t('Public participation','Участие сообщества')}</h2><p>{t('Request public repository counts directly from GitHub. Comments include replies by maintainers. These counts do not measure site visitors.','Запросите публичную статистику напрямую у GitHub. В комментарии входят ответы авторов проекта. Посещения сайта считаются отдельно.')}</p><button id="load">GitHub ↗</button><output id="counts" aria-live="polite"></output></section></main></body></html>'''
 (out/(lang+'.html')).write_text(html)
 home=root/t('index.html','ru.html')
 mark='<a href="/adoption/'+lang+'.html">'
 s=home.read_text()
 assert mark in s
 if '/visibility/' not in s:home.write_text(s.replace(mark,mark,1).replace('</a>', '</a>',1).replace('<a href="/international/'+lang+'.html">',f'<a href="/visibility/{lang}.html">'+t('Research brief','Обзор 100 сетей')+' ↗</a><a href="/international/'+lang+'.html">',1))
 sm=root/'sitemap.xml'
 s=sm.read_text()
 if base+lang+'.html' not in s:sm.write_text(s.replace('</urlset>',f'<url><loc>{base}{lang}.html</loc></url>\n</urlset>'))
maps=[line.split()[-1].replace('https://lattivane.com/','') for line in (root/'robots.txt').read_text().splitlines() if line.startswith('Sitemap:')]
for m in maps:ET.parse(root/m)
(root/'sitemap-index.xml').write_text('<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join('<sitemap><loc>https://lattivane.com/'+m+'</loc></sitemap>' for m in maps)+'</sitemapindex>')

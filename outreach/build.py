"""Install the bilingual trust center after the ecosystem export."""
from pathlib import Path
import sys,json,shutil,zipfile
src=Path(__file__).resolve().parent
repo='https://github.com/Lattivane/quantum-intelligence'
base='https://lattivane.com/outreach/'
def build(site):
 out=site/'outreach'
 out.mkdir(exist_ok=True)
 for file in ['checks.json','directory.md','mobile.css','live.js']:
  shutil.copy(src/file,out/file)
 shutil.copy(site/'ecosystem/style.css',out/'style.css')
 with zipfile.ZipFile(out/'starter.zip','w',zipfile.ZIP_DEFLATED) as z:
  for f in ['starter.py','starter.mjs','START.md']:z.write(src/f,f)
  z.write(site/'ecosystem/catalog.json','catalog.json')
 for p in (site/'observatory').glob('??-*.html'):
  s=p.read_text()
  if 'name="viewport"' not in s:p.write_text(s.replace('<meta charset="utf-8">','<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'))
 for lang in ['en','ru']:
  def t(a,b):return b if lang=='ru' else a
  other=t('ru','en')
  title=t('Trace a network claim','Проверьте данные о сети')
  feed=t('/weekly.xml','/ru-weekly.xml')
  desc=t('Inspect the source, reproduce our counts or report a discrepancy. No registration required.','Откройте источник, повторите подсчёт или сообщите об ошибке. Регистрация на сайте не нужна.')
  (out/(lang+'.html')).write_text(f'''<!doctype html><html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title} · LATTIVANE</title><meta name="description" content="{desc}"><link rel="canonical" href="{base}{lang}.html"><link rel="alternate" hreflang="{other}" href="{base}{other}.html"><link rel="alternate" hreflang="{lang}" href="{base}{lang}.html">
<link rel="alternate" type="application/rss+xml" href="{feed}" title="LATTIVANE Weekly"><link rel="stylesheet" href="style.css"><link rel="stylesheet" href="mobile.css">
<style>header{{padding:22px 0 42px}}h1{{max-width:18ch}}#records{{max-height:420px;overflow:auto}}#records p{{border-bottom:1px solid #264155;padding-bottom:12px;overflow-wrap:anywhere}}section{{padding:24px 0;margin:24px 0}}select,input{{margin:6px 0}}#q{{width:min(420px,100%)}}article{{margin:18px 0}}h2{{overflow-wrap:anywhere}}nav a{{display:flex;align-items:center}}</style></head>
<body><header><a href="/{t('index','ru')}.html">◈　L A T T I V A N E</a><a href="{other}.html">{other.upper()} ↗</a></header>
<main><small>GLOBAL TRUST CENTER　/　2026.12</small><h1>{title}</h1><p>{desc}</p>
<nav><a href="/ecosystem/{lang}.html?id=hash#terminal">{t('Explore an example','Открыть пример')}</a><a href="#registry">{t('150 candidates','150 кандидатов')}</a><a href="#start">Python + Node.js</a><a href="#weekly">RSS</a></nav>
<section><h2>{t('What the numbers mean','Как читать данные')}</h2>
<p>{t('The 18 December 2026 snapshot covers 100 networks. Of the 53 classified records, six mention mainnet support. The remaining 47 lack sufficient evidence for a stage. Another 150 directory entries describe registry identities only.','Срез от 18 декабря 2026 года охватывает 100 сетей. Из 53 записей с оценкой у шести указан этап основной сети. Для 47 сетей данных недостаточно. Ещё 150 записей описывают только идентификаторы в реестрах.')}</p>
<p>{t('The index concerns account signing. Proposal, test, mainnet option and mainnet default describe different stages. A document date, source retrieval date and release date can differ. This AI-assisted project does not independently certify security.','Индекс описывает подпись транзакций. Предложение, испытание, опция основной сети и режим по умолчанию — разные этапы. Даты документа, проверки ссылки и выпуска могут различаться. Проект использует ИИ и не проводит независимую сертификацию безопасности.')}</p>
<nav><a href="/authority/{lang}/center.html#trust">{t('Method','Методика')}</a><a href="/review-lab/index.html?lang={lang}#monitor">{t('Source log','Проверки')}</a><a href="{repo}/commits/main/">{t('Changes','История')}</a></nav></section>
<section id="registry"><small>QUANTUM PASSPORT 5.0</small><h2>{t('Check a registry ID','Проверка идентификатора')}</h2>
<p>{t('We compared 50 Cosmos entries and 100 EVM entries with their upstream files. A match means the chain ID and GitHub file revision agree with the captured record. It does not confirm operation or migration. Select a record for its passport.','Сверены 50 записей Cosmos и 100 записей EVM. Совпадение означает, что ID сети и версия файла GitHub соответствуют сохранённым данным. Работа сети и внедрение технологии требуют отдельных подтверждений. Выберите запись для открытия паспорта.')}</p>
<input id="q" type="search" aria-label="{t('Search','Поиск')}" placeholder="{t('Name, ID or ticker','Название, ID или тикер')}">
<select id="filter" aria-label="{t('Status','Статус')}"><option value="">{t('All','Все')}</option><option value="same">{t('Matches','Совпадают')}</option><option value="updated">{t('Changed','Изменились')}</option><option value="review">{t('Review ID','Проверить ID')}</option><option value="unavailable">{t('Unavailable','Недоступно')}</option></select>
<p role="status"><strong id="count"></strong> · <span id="sync"></span> · <a href="checks.json">JSON ↓</a></p><div id="records" tabindex="0"></div>
<article><h3>Archway · archway-1</h3><p>{t('The token transfer guide describes a wallet workflow. A production release naming the supported account options would be needed before assigning a migration stage.','Руководство по переводам описывает работу кошелька. Для оценки внедрения нужен документ о выпуске в основной сети с указанием поддерживаемых типов аккаунтов.')}</p><a href="https://docs.archway.io/community/managing-tokens/send-tokens">Archway ↗</a></article></section>
<section id="start"><h2>{t('Reproduce the sample','Повторите подсчёт')}</h2><p>{t('Unzip the starter and run either command offline. Both examples should return 100 indexed, 53 classified and 150 candidates. Append --live to request the published data.','Распакуйте архив и выполните любую команду без интернета. Ожидается 100 записей индекса, 53 с оценкой и 150 кандидатов. Добавьте --live для запроса публичных данных.')}</p>
<pre>python3 starter.py
node starter.mjs</pre>
<nav><a href="starter.zip" download>Starter ZIP ↓</a><a href="/growth/{lang}.html">API + SDK</a><a href="{repo}/issues/4">{t('Compare IDs','Сравнить ID')}</a><a href="{repo}/issues/5">{t('Keyboard test','Проверка клавиатуры')}</a></nav></section>
<section id="weekly"><h2>{t('Weekly research letter','Еженедельный бюллетень')}</h2><p>{t('Add the feed URL to an RSS reader to follow the weekly review. Email is not collected.','Добавьте адрес ленты в RSS-ридер для получения еженедельного обзора. Электронная почта не требуется.')}</p>
<nav><a href="{feed}">RSS · {lang.upper()}</a><a href="/{t('global','ru-global')}.html">{t('Read the issue','Читать выпуск')}</a><a href="/growth/feed.xml">Research RSS</a></nav>
<h3>GitHub</h3><strong id="stats">…</strong><p>{t('Stars and forks measure repository activity. We cannot infer visitor or user counts from them. Public requests to GitHub omit credentials and referrers.','Звёзды и форки отражают активность репозитория. По ним нельзя определить число посетителей или пользователей. Запросы к GitHub выполняются без учётных данных и адреса страницы.')}</p>
<nav><a href="{repo}/issues">{t('Report an issue','Сообщить об ошибке')}</a><a href="directory.md">{t('Directory draft','Заявка для каталогов')}</a></nav></section></main><script src="live.js"></script></body></html>''')
  for path,marker in [('index.html' if lang=='en' else 'ru.html','<div class="news52">'),('growth/'+lang+'.html','<nav>'),('ecosystem/'+lang+'.html','<nav>'),('expansion/'+lang+'.html','<nav>')]:
   p=site/path
   if not p.exists():continue
   s=p.read_text()
   if '/outreach/' in s:continue
   assert marker in s
   s=s.replace(marker,marker+f'<a href="/outreach/{lang}.html">{t("Verify data","Проверить данные")} ↗</a>',1)
   if '/' in path:s=s.replace('</head>','<link rel="stylesheet" href="/outreach/mobile.css"></head>')
   p.write_text(s)
 p=site/'sitemap.xml'
 if p.exists() and base not in p.read_text():p.write_text(p.read_text().replace('</urlset>',''.join(f'<url><loc>{base}{l}.html</loc></url>\n' for l in ['ru','en'])+'</urlset>'))
if __name__=='__main__':build(Path(sys.argv[1]))

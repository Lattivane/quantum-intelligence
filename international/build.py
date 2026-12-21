from pathlib import Path
import json,shutil,sys,zipfile,subprocess,tempfile
from html import escape as h
src=Path(__file__).resolve().parent
base='https://lattivane.com/international/'
gh='https://github.com/Lattivane/quantum-intelligence'
def load(p):return json.loads(p.read_text())
def build(site,packages):
 out=site/'international';out.mkdir(exist_ok=True)
 for name in ['notes.json','crosscheck.json','usage.js','verify.js','dashboard.js','launch.css']:shutil.copy(src/name,out/name)
 shutil.copy(site/'observatory/style.css',out/'style.css')
 with zipfile.ZipFile(out/'clients.zip','w',zipfile.ZIP_DEFLATED) as z:
  for ext in ['whl','tgz']:
   files=list(packages.glob('*.'+ext));assert len(files)==1
   z.write(files[0],files[0].name)
 rows=load(site/'ecosystem/catalog.json')['records']
 notes=load(src/'notes.json')
 checks={x[0]:x for x in load(src/'crosscheck.json')}
 assert len(checks)==150 and set(checks)=={r['chain'] for r in rows if r['candidate']}
 flags=[r for r in rows if r['candidate'] and checks[r['chain']][3]=='review']
 assert len(flags)==4
 for lang in ['en','ru']:
  def t(a,b):return b if lang=='ru' else a
  other=t('ru','en')
  title=t('Check a network before integration','Проверьте сеть перед интеграцией')
  desc=t('Prepare a dated account-signing review, compare registry records and try two developer packages.','Соберите обзор по подписям транзакций, сопоставьте реестры и попробуйте два пакета для разработчиков.')
  options=''
  for r in rows:
   if r['candidate']:continue
   name=r['name']+' · '+r['symbol']
   label=t(r['label'],['Нет оценки','Предложение','Испытания','Опция основной сети','По умолчанию'][r['stage'] or 0])
   options+=f'<option value="{h(json.dumps([name,label,r["sources"][0]],ensure_ascii=False))}" {"selected" if r["symbol"]=="BTC" else ""}>{h(name)}</option>'
  briefs=''.join(f'<article id="{slug}"><h3>{h(name)}</h3><p>{h(t(en,ru))}</p><nav><a href="{h(url)}">{t("Document","Документ")} ↗</a><a href="/authority/{lang}/{slug}.html">Passport ↗</a></nav></article>' for slug,name,url,en,ru in notes)
  issues=''.join(f'<li><a href="/authority/{lang}/{r["slug"]}.html">{h(r["name"])}</a> · {h(r["symbol"])} / {h(checks[r["chain"]][4])}</li>' for r in flags)
  data={'@context':'https://schema.org','@type':'Article','headline':title,'description':desc,'inLanguage':lang,'datePublished':'2026-12-21','url':base+lang+'.html','author':{'@type':'Organization','name':'LATTIVANE'},'citation':[n[2] for n in notes]}
  html=f'''<!doctype html><html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title} · LATTIVANE</title><meta name="description" content="{desc}"><meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><link rel="canonical" href="{base}{lang}.html"><link rel="alternate" hreflang="en" href="{base}en.html"><link rel="alternate" hreflang="ru" href="{base}ru.html"><link rel="alternate" hreflang="x-default" href="{base}en.html">
<link rel="alternate" type="application/rss+xml" href="/{t('weekly','ru-weekly')}.xml" title="Weekly"><link rel="stylesheet" href="style.css"><link rel="stylesheet" href="launch.css"><script type="application/ld+json">{json.dumps(data,ensure_ascii=False)}</script></head>
<body><header><a href="/{t('index','ru')}.html">◈　L A T T I V A N E</a><a href="/expansion/{lang}.html">3D Atlas ↗</a><a href="{other}.html">{other.upper()} ↗</a></header>
<main><small>INTERNATIONAL RESEARCH　/　2026.12</small><h1>{title}</h1><p>{desc}</p>
<nav><a href="#business">{t('Build a report','Собрать отчёт')}</a><a href="#sdk">SDK</a><a href="#evidence">{t('Registry study','Сверка реестров')}</a><a href="#metrics">{t('Metrics','Статистика')}</a></nav>
<section id="business"><small>01　/　PILOT</small><h2>{t('Select a review scope','Выберите задачу')}</h2>
<select id="role" aria-label="{t('Role','Роль')}"><option>{t('Bank','Банк')}</option><option>{t('Exchange','Биржа')}</option><option>{t('Developer','Разработчик')}</option></select>
<select id="net" aria-label="{t('Network','Сеть')}">{options}</select>
<button id="add">{t('Add network','Добавить сеть')}</button> <button id="clear">{t('Clear','Очистить')}</button>
<pre id="pilot" aria-live="polite"></pre><a id="save" download="lattivane-review.txt">TXT ↓</a>
<p>{t('The report stays in your browser. Share only public findings in the pilot issue.','Отчёт остаётся в браузере. В обсуждении пилота публикуйте только открытые сведения.')}</p><nav><a href="{gh}/issues/6">{t('Join the pilot','Участвовать в пилоте')} ↗</a><a href="/ecosystem/{lang}.html">{t('Watchlist','Мой список')}</a></nav></section>
<section id="sdk"><small>02　/　DEVELOPER</small><h2>Python + Node.js</h2><p>{t('Download and extract the ZIP. Run one command inside the extracted folder. These local builds require no registry account.','Скачайте ZIP, распакуйте и выполните одну команду в папке с файлами. Аккаунт в реестре не нужен.')}</p>
<nav><a href="clients.zip" download>SDK 0.1.0 ↓</a><a href="/growth/{lang}.html">API ↗</a><a href="{gh}/tree/main/growth">GitHub ↗</a></nav>
<pre>python3 -m pip install --no-index --no-deps ./lattivane_research_client-0.1.0-py3-none-any.whl</pre>
<pre>npm install --offline --ignore-scripts --no-audit ./lattivane-research-client-0.1.0.tgz</pre>
<p>{t('Use the published data without installation','Откройте данные без установки')} · <a href="/growth/v1/BTC.json">BTC JSON</a></p></section>
<section id="evidence"><small>03　/　2026-12-21</small><h2>{t('Four symbol differences in 150 records','Четыре расхождения в 150 записях')}</h2>
<p>{t('We compared 50 Cosmos asset lists and 100 EVM directory files to the catalog. In 146 records the identifier and symbol matched exactly. Two differences involve letter case. Dogechain and Humanode also differ in the symbol itself. Join datasets by passport ID and check the asset separately.','Сопоставили каталог с 50 списками активов Cosmos и 100 файлами реестра EVM. В 146 записях идентификатор и тикер совпали точно. В двух случаях различается регистр букв. У Dogechain и Humanode отличаются обозначения. Для сопоставления используйте ID паспорта и проверяйте актив отдельно.')}</p>
<ul>{issues}</ul><a href="crosscheck.json">JSON ↓</a>
<h2>{t('Eight questions for maintainers','Восемь вопросов разработчикам')}</h2><p>{t('Account and wallet references are starting points. All eight networks remain unranked candidates.','Ссылки на документацию аккаунтов и кошельков служат отправной точкой. Все восемь сетей остаются кандидатами без рейтинга.')}</p>{briefs}</section>
<section id="metrics"><h2>{t('Measurement','Статистика')}</h2>
<p>{t('Page opens in this browser on selected pages over the last 30 days. No unique visitor count. Data stays on this device.','Открытия отдельных страниц в этом браузере за последние 30 дней. Уникальные посетители не подсчитываются. Данные остаются на устройстве.')}</p><strong id="views"></strong> <button id="reset">{t('Reset','Сбросить')}</button>
<h3>{t('Import daily search data','Импорт поисковых данных по дням')}</h3><p>{t('Choose a local CSV with Date, Clicks and Impressions. Use YYYY-MM-DD and whole numbers. No file is uploaded.','Выберите локальный CSV с колонками Дата, Клики и Показы. Формат даты YYYY-MM-DD, числа целые. Файл не отправляется на сервер.')}</p>
<input id="file" type="file" accept=".csv,text/csv" aria-label="CSV"><p id="search" role="status">—</p>
<nav><a href="/outreach/{lang}.html#weekly">RSS</a><a href="/outreach/{lang}.html">Trust Center</a></nav></section></main>
<script defer src="dashboard.js"></script></body></html>'''
  (out/(lang+'.html')).write_text(html)
  for r in rows:
   if not r['candidate']:continue
   p=site/'authority'/lang/(r['slug']+'.html')
   s=p.read_text()
   if 'id="verify"' in s:continue
   key,url,sha,state,*alt=checks[r['chain']]
   label=t('Symbol matches','Обозначение совпало') if not alt else t('Compare symbols','Сверьте обозначения')+' · '+h(r['symbol'])+' / '+h(alt[0])
   block=f'''<section style="overflow-wrap:anywhere"><small>2026-12-21 · {h(key)}</small><h3>{label}</h3><a href="{h(url)}">{t('Second reference','Второй источник')} ↗</a>　<button type="button" style="min-height:44px" id="verify" data-url="{h(url)}" data-id="{h(key if key.startswith('eip155:') else r['slug'][9:])}" data-symbol="{h(r['symbol'])}">{t('Check on GitHub','Сверить с GitHub')}</button><p id="outcome" role="status"></p><a href="/international/{lang}.html#{r['slug'] if any(a[0]==r['slug'] for a in notes) else 'evidence'}">{t('Study and limits','Обзор и ограничения')} ↗</a></section><script defer src="/international/verify.js"></script>'''
   assert '</main>' in s,p
   p.write_text(s.replace('</main>',block+'</main>',1))
  for path,marker in [(t('index.html','ru.html'),'<div class="news52">'),('growth/'+lang+'.html','<nav>'),('outreach/'+lang+'.html','<nav>'),('ecosystem/'+lang+'.html','<nav>'),('expansion/'+lang+'.html','<nav>'),('international/'+lang+'.html',None)]:
   p=site/path;s=p.read_text()
   if 'international/usage.js' in s:continue
   if marker:
    assert marker in s
    s=s.replace(marker,marker+f'<a href="/international/{lang}.html">{t("Pilot report","Пилотный отчёт")} ↗</a>',1)
   assert '</head>' in s
   p.write_text(s.replace('</head>','<script defer src="/international/usage.js"></script></head>',1))
 p=site/'sitemap.xml'
 if base not in p.read_text():p.write_text(p.read_text().replace('</urlset>',''.join(f'<url><loc>{base}{l}.html</loc></url>\n' for l in ['en','ru'])+'</urlset>'))
if __name__=='__main__':build(Path(sys.argv[1]),Path(sys.argv[2]))

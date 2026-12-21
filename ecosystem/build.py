from pathlib import Path
import json,shutil,sys
from xml.etree import ElementTree as ET
from html import escape as h
src=Path(__file__).resolve().parent
root=src.parent
base='https://lattivane.com/ecosystem/'
repo='https://github.com/Lattivane/quantum-intelligence'
def load(p):return json.loads(p.read_text(encoding='utf8'))
def put(p,s):p.write_text(s,encoding='utf8')
def build(site):
    out=site/'ecosystem'
    out.mkdir(exist_ok=True,parents=True)
    rows=load(site/'authority/catalog.json')['records']
    checks=load(root/'review-lab/status.json')
    by={r['ticker']:r for r in checks['records']}
    notes={r['ticker']:r for r in load(root/'review-lab/notes.json')}
    scopes=dict(s.split('|') for s in (root/'expansion/scope.txt').read_text().splitlines())
    indexed=[r for r in rows if not r['candidate']]
    assert len(rows)==250 and len(indexed)==len(by)==100
    assert [sum(r['stage']==k for r in indexed) for k in [None,1,2,3,4]]==[47,41,6,5,1]
    assert all(r['stage'] is None and r['rank'] is None for r in rows if r['candidate'])
    for r in indexed:
        k=r['symbol']
        assert r['date']==checks['snapshot'] and by[k]['url'] in r['sources']
        r.update(ticker=k,check=by[k],editorial=notes.get(k),scope=scopes.get(k))
    previous=[r for r in indexed if r['history'][-2]['tracked']]
    changed=[r for r in previous if r['history'][-2]['stage']!=r['stage']]
    assert len(previous)==100 and [r['symbol'] for r in changed]==['HASH']
    count=len({u for r in rows for u in r['sources']})
    put(out/'catalog.json',json.dumps(dict(schema=1,snapshot=checks['snapshot'],records=rows),ensure_ascii=False))
    for file in ['core.js','app.js','theme.css','examples.py','examples.mjs','distribution.md']:shutil.copy(src/file,out/file)
    shutil.copy(root/'observatory/sync.js',out/'sync.js')
    shutil.copy(root/'observatory/style.css',out/'style.css')
    for lang in ['ru','en']:
        def t(a,b):return b if lang=='ru' else a
        other=t('ru','en')
        title=t('Track blockchain migration','Следите за переходом блокчейнов')
        desc=t('Explore 100 indexed networks and 150 registry candidates. Follow changes to public evidence for post-quantum account signing.','Изучайте 100 сетей индекса и 150 кандидатов из реестров. Следите за изменениями в документации о постквантовой подписи транзакций.')
        headline=t('One change across 100 records','Одно изменение на 100 записей')
        body=t('From version 2.2.0 on 17 December to the 18 December 2026 snapshot, Provenance (HASH) moved from unclassified to proposal. The classified sample grew from 52 to 53. The mainnet group stayed at six, so its share fell from 11.5% to 11.3% without a single downgrade.','Между версией 2.2.0 от 17 декабря и срезом от 18 декабря 2026 года Provenance (HASH) перешла из категории без оценки в категорию предложений. Число сетей с оценкой выросло с 52 до 53. В группе основной сети осталось шесть записей. Её доля снизилась с 11,5% до 11,3% без единого понижения оценки.')
        feed=ET.Element('rss',version='2.0');ch=ET.SubElement(feed,'channel')
        for key,v in dict(title='LATTIVANE · '+title,link=base+lang+'.html',description=desc,language=lang).items():ET.SubElement(ch,key).text=v
        for slug,name,description in [('report',headline,body),('terminal',t('Passport 4.0 directory','Каталог паспортов 4.0'),desc)]:
            item=ET.SubElement(ch,'item')
            for k,v in dict(title=name,description=description,link=base+lang+'.html#'+slug,guid=base+lang+'.html?release=20261221#'+slug,pubDate='Mon, 21 Dec 2026 05:00:00 GMT').items():ET.SubElement(item,k).text=v
        ET.ElementTree(feed).write(out/(lang+'.xml'),encoding='utf-8',xml_declaration=True)
        weekly=t('/weekly.xml','/ru-weekly.xml')
        put(out/(lang+'.html'),f'''<!doctype html><html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title} · LATTIVANE</title><meta name="description" content="{desc}"><meta property="og:title" content="{title} · LATTIVANE"><meta property="og:description" content="{desc}">
<link rel="canonical" href="{base}{lang}.html"><link rel="alternate" hreflang="ru" href="{base}ru.html"><link rel="alternate" hreflang="en" href="{base}en.html"><link rel="alternate" type="application/rss+xml" title="LATTIVANE" href="{lang}.xml">
<link rel="stylesheet" href="style.css"><link rel="stylesheet" href="theme.css"></head><body>
<header><a href="/{t('index','ru')}.html">◈　L A T T I V A N E</a><a href="/expansion/{lang}.html">3D · 15 {t('languages','языков')} ↗</a><a id="lang" href="{other}.html">{other.upper()} ↗</a></header>
<main><small>GLOBAL LAUNCH &amp; ECOSYSTEM　/　2026.12</small><h1>{title}</h1><p>{desc}</p>
<nav><a href="#watch">★ {t('Watchlist','Мой список')}</a><a href="#terminal">{t('Terminal','Терминал')}</a><a href="#play">API Playground</a><a href="#report">{t('Report','Обзор')}</a><a href="#road">{t('Roadmap','Планы')}</a></nav>
<section id="watch"><h2>{t('Your watchlist','Мой список')} <small id="size"></small></h2>
<p>{t('Saved in this browser only. On opening or refreshing, the page compares your last acknowledged records with the current publication and the public GitHub source log. No background notifications.','Список хранится в этом браузере. При открытии или обновлении страницы записи сравниваются с последними отмеченными вами данными и публичным журналом GitHub. Фоновых уведомлений нет.')}</p>
<div class="line"><button id="sample">{t('Add 6 examples','Добавить 6 примеров')}</button><button id="import">{t('Import Terminal Pro stars','Импорт из Terminal Pro')}</button><button id="refresh">{t('Refresh sources','Обновить источники')}</button><a href="{lang}.xml">RSS</a><a href="{weekly}">{t('Weekly RSS','Еженедельный RSS')}</a></div>
<p id="state" role="status"></p><p id="storage" role="status"></p><div id="stars"></div><div id="alerts" aria-live="polite"></div><button id="ack" hidden>{t('Mark changes as read','Отметить изменения прочитанными')}</button></section>
<section id="terminal"><small>RESEARCH TERMINAL　/　250</small><h2>{t('Evidence by network','Данные по сетям')}</h2>
<p>{t('Index dated 18 Dec 2026. Registry entries dated 21 Dec. Rank equals one plus the number of records at a higher documented stage. Ties share rank. Only 53 classified records qualify. This is not a security score.','Индекс на 18 декабря 2026 года. Реестр на 21 декабря. Место равно единице плюс число сетей с более высоким документированным этапом. При равенстве этапов место общее. В рейтинге 53 записи с оценкой. Рейтинг не измеряет безопасность.')}</p>
<div id="chart"></div><div class="line"><input type="search" id="query" aria-label="{t('Search','Поиск')}" placeholder="{t('Name, symbol or ID','Название, тикер или ID')}"><select id="group" aria-label="{t('Group','Группа')}"></select><select id="sort" aria-label="{t('Sort','Сортировка')}"><option value="rank">{t('Rank','Место')}</option><option value="name">{t('Name','Название')}</option><option value="sources">{t('Source count','Количество ссылок')}</option></select>
<span id="total"></span><a id="csv" download="lattivane.csv">CSV ↓</a><a id="json" download="lattivane.json">JSON ↓</a></div>
<div class="desk"><div id="list" tabindex="0"></div><article id="passport"><a href="catalog.json">JSON ↓</a></article></div></section>
<section id="play"><h2>API Playground</h2><p>{t('Run a read-only request for the selected passport. Registry records do not have an index endpoint.','Выполните запрос по выбранному паспорту. Для кандидатов отсутствует отдельный запрос к индексу.')}</p>
<div class="line"><select id="key" aria-label="Passport"></select><select id="mode" aria-label="API"><option>Passport</option><option>Index</option></select><button id="run">GET</button></div>
<a id="endpoint"></a><pre id="code"></pre><pre id="response" role="status"></pre>
<nav><a href="examples.py" download>Python ↓</a><a href="examples.mjs" download>Node.js ↓</a><a href="{repo}/tree/main/ecosystem">GitHub ↗</a><a href="/growth/{lang}.html">SDK ↗</a></nav></section>
<section id="report"><small>RESEARCH NOTE　/　2026-12-21</small><h2>{headline}</h2><p>{body}</p><p>{t('Across all 100 networks the proportion is unchanged at 6%. The directory contains','Среди всех 100 сетей доля осталась равной 6%. В каталоге')} {count} {t('unique URLs including registry metadata. A link alone is not evidence of deployment.','уникальных ссылок с учётом метаданных реестров. Наличие ссылки само по себе не подтверждает внедрение.')}</p>
<nav><a href="?id=hash#terminal">HASH ↗</a><a href="/expansion/{lang}.pdf">PDF ↓</a><a href="{weekly}">RSS</a><a href="/{t('global','ru-global')}.html">{t('Weekly review','Недельный обзор')}</a></nav></section>
<section id="road"><h2>{t('Public roadmap','Дорожная карта')}</h2>
<p>2026-12-18　·　{t('Published the 100-network index snapshot.','Опубликован срез индекса по 100 сетям.')}</p>
<p>2026-12-21　·　{t('Released the atlas, developer hub, local watchlist and directory.','Выпущены атлас, раздел разработчика, локальный список и каталог.')}</p>
<p>{t('Next · Seek second sources for partial records, review open questions and validate external integrations with public examples.','Далее · Найти дополнительные источники для частичных подтверждений, проверить открытые вопросы и собрать публичные примеры сторонних интеграций.')}</p>
<nav><a href="{repo}/issues">{t('Participate','Участвовать')}</a><a href="distribution.md">{t('Launch guide','План запуска')}</a><a href="/expansion/press.zip">Media kit</a><a href="/growth/launch.md">{t('Channel drafts','Черновики')}</a></nav></section></main>
<script src="sync.js"></script><script src="core.js"></script><script src="app.js"></script></body></html>''')
        for path,marker in [(site/t('index.html','ru.html'),'<div class="news52">'),(site/'growth'/(lang+'.html'),'<nav>'),(site/'expansion'/(lang+'.html'),'<nav>'),(site/'authority'/lang/'index.html','<div class="line">')]:
            if path.exists() and '/ecosystem/' not in path.read_text():
                s=path.read_text();assert marker in s,path
                put(path,s.replace(marker,marker+f'<a href="/ecosystem/{lang}.html">★ {t("Watchlist","Мой список")}</a>',1))
    path=site/'sitemap.xml'
    if path.exists() and base not in path.read_text():put(path,path.read_text().replace('</urlset>',''.join(f'<url><loc>{base}{l}.html</loc></url>\n' for l in ['ru','en'])+'</urlset>'))
if __name__=='__main__':build(Path(sys.argv[1]))

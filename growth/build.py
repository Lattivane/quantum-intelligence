"""Build the two-language developer release. Standard library only."""
from pathlib import Path
import json,sys,shutil,textwrap,zipfile
from html import escape as h
from xml.etree import ElementTree as ET
src=Path(__file__).resolve().parent
root=src.parent
base='https://lattivane.com/growth/'
gh='https://github.com/Lattivane/quantum-intelligence'
date='2026-12-18'
release='2026-12-21'
def read(p):return json.loads((root/p).read_text())
def dump(x):return json.dumps(x,ensure_ascii=False,indent=2)
def put(p,s):p.write_text(s,encoding='utf8')
def link(u,title):return f'<a href="{h(u)}">{h(title)}</a>'
def records():
    d=read('data/networks.json')
    assert d['snapshot']['reviewed']==date
    notes={n['ticker']:n for n in read('review-lab/notes.json')}
    notes['SOL']=dict(url='https://solana.com/news/post-quantum-update-december-14',section='Solana · 14 December',reviewed=release,kind='scope',en='Solana describes an application-specific mainnet implementation by Squads alongside development-network activity. The index preserves its historical test label. Neither observation establishes a default for every account.',ru='Обзор Solana описывает отдельную реализацию Squads в основной сети и испытания в сети разработки. В индексе сохранена историческая отметка о тестах. По этим сведениям нельзя судить о режиме по умолчанию для всех аккаунтов.')
    scope=dict(s.split('|') for s in (root/'expansion/scope.txt').read_text().splitlines())
    for r in d['networks']:
        k=r['ticker']
        yield dict(schema=1,snapshot=date,ticker=k,network=r['network'],stage=r['stage'],sources=r['sources'],scope_en=scope.get(k),editorial=notes.get(k),passport='https://lattivane.com/expansion/en.html?net='+k)
def svg(row,badge):
    k=row['ticker'];stage=['Unclassified','Proposal','Test deployment','Mainnet option','Mainnet default'][row['stage'] or 0]
    if badge:return f'''<svg xmlns="http://www.w3.org/2000/svg" width="340" height="30" role="img" aria-label="{k} {stage} {date}"><rect width="340" height="30" rx="6" fill="#0b192c"/><g font-family="sans-serif" font-size="12"><text x="10" y="20" fill="#7fe6db">{k}</text><text x="100" y="20" fill="white">{stage}</text><text x="249" y="20" fill="#b6cbe2">{date}</text></g></svg>'''
    summary=(row['editorial'] or {}).get('en') or row['scope_en'] or 'The stage reflects a documentation snapshot. Check the referenced release and supported account type before citing it.'
    lines=''.join(f'<text x="72" y="{350+i*36}" font-size="24">{h(l)}</text>' for i,l in enumerate(textwrap.wrap(summary,68)))
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" role="img" aria-label="{k} documentation snapshot">
<defs><radialGradient id="g"><stop stop-color="#154464"/><stop offset="1" stop-color="#070f20"/></radialGradient></defs><rect width="1200" height="630" fill="#070f20"/><circle cx="1010" cy="110" r="320" fill="url(#g)"/>
<g stroke="#64dcca" opacity=".5" fill="none">{''.join(f'<ellipse cx="1030" cy="115" rx="138" ry="{i*15}" transform="rotate(-30 1030 115)"/>' for i in range(1,10))}</g>
<g font-family="sans-serif" fill="#eaf6ff"><text x="72" y="78" font-size="22" letter-spacing="5" fill="#83e7db">LATTIVANE / ACCOUNT SIGNING</text>
<text x="72" y="183" font-size="48" font-weight="bold">{h(row['network'])} · {k}</text><text x="72" y="261" font-size="35" fill="#83e7db">{stage} · {date}</text>{lines}
<text x="72" y="575" font-size="21" fill="#abc7e0">lattivane.com/growth/en.html?net={k}   /   Research only · No security certification</text></g></svg>'''
def page(lang,slug,title,desc,body,kind='WebPage'):
    other='en' if lang=='ru' else 'ru'
    path=lang+slug+'.html'
    meta={'@context':'https://schema.org','@type':kind,'name':title,'headline':title,'description':desc,'datePublished':release,'inLanguage':lang,'url':base+path,'author':{'@type':'Organization','name':'LATTIVANE'}}
    structured=dump(meta).replace('<',r'\u003c')
    return f'''<!doctype html><html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{h(title)} | LATTIVANE</title><meta name="description" content="{h(desc)}"><link rel="canonical" href="{base+path}"><meta property="og:title" content="{h(title)}"><meta property="og:description" content="{h(desc)}">
<link rel="alternate" hreflang="en" href="{base}en{slug}.html"><link rel="alternate" hreflang="ru" href="{base}ru{slug}.html"><link rel="alternate" type="application/rss+xml" href="feed.xml" title="Research briefs"><link rel="stylesheet" href="style.css">
<script type="application/ld+json">{structured}</script></head><body><header><a href="/{'ru' if lang=='ru' else 'index'}.html">◈　L A T T I V A N E</a><a href="{lang}.html">Developer Hub</a><a id="other" href="{other+slug}.html">{other.upper()} ↗</a></header><main><small>DEVELOPER ADOPTION　/　{release}</small><h1>{h(title)}</h1><p>{h(desc)}</p>{body}</main></body></html>'''
def build(site):
    out=site/'growth'
    for folder in ['badges','cards','v1']:(out/folder).mkdir(parents=True,exist_ok=True)
    for p in ['js/index.mjs','python/lattivane_client.py','ui.js','launch.md','plan.md']:
        shutil.copy(src/p,out/Path(p).name)
    shutil.copy(root/'observatory/style.css',out/'style.css')
    with (out/'style.css').open('a') as f:f.write('''a{overflow-wrap:anywhere}img{max-width:100%;height:auto}pre{padding:18px;font-size:14px;max-height:350px;white-space:pre-wrap;overflow-wrap:anywhere}h1{max-width:22ch}article{margin:20px 0}#tools{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,350px),1fr));gap:20px}#tools article{margin:0}textarea{margin:14px 0}button{margin:5px 0}#directory a{display:inline-block;margin:4px 16px 4px 0}li{margin:10px 0}header{padding-bottom:28px}nav{margin-top:18px}#api{display:block;margin:14px 0}''')
    rows=list(records())
    assert len(rows)==len({r['ticker'] for r in rows})==100
    put(out/'v1/index.json',dump(dict(schema=1,snapshot=date,records=rows)))
    for r in rows:
        k=r['ticker']
        put(out/f'v1/{k}.json',dump(r))
        for group in ['badges','cards']:put(out/group/(k+'.svg'),svg(r,group=='badges'))
    with zipfile.ZipFile(out/'client.zip','w',zipfile.ZIP_DEFLATED) as z:
        for p in ['js/index.mjs','js/package.json','js/README.md','python/pyproject.toml','python/README.md','python/lattivane_client.py']:z.write(src/p,p)
    urls=[]
    rss=ET.Element('rss',version='2.0');ch=ET.SubElement(rss,'channel')
    for key,val in dict(title='LATTIVANE · Research briefs',link=base+'en.html',description='Account signing and evidence scope').items():ET.SubElement(ch,key).text=val
    for lang in ['en','ru']:
        ru=lang=='ru'
        def t(a,b):return b if ru else a
        brief=[]
        for r in rows:
            n=r['editorial']
            if not n:continue
            k=r['ticker'];name=r['network'];slug='-'+k
            title=t(f'{name} post-quantum migration evidence',f'{name} и постквантовый переход')
            stage=t(['Unclassified','Proposal','Test deployment','Mainnet option','Mainnet default'],['Нет оценки','Предложение','Тестирование','Опция основной сети','По умолчанию'])[r['stage'] or 0]
            urls.append(lang+slug+'.html')
            brief.append(link(urls[-1],name))
            sources=list(dict.fromkeys([n['url']]+r['sources']))
            body=f'''<article><small>{t('Index snapshot','Срез индекса')} · {date}</small><h2>{h(stage)}</h2><img src="badges/{k}.svg" alt="{k} {stage}"><p>{t('This stage applies to published account-signing documentation. It does not measure individual use or certify security.','Этап относится к документации о подписи транзакций. Он не измеряет фактическое использование и не подтверждает безопасность.')}</p>
            <p>{t('Editorial check','Проверка материала')} · {n['reviewed']} · {link(n['url'],n['section'])}</p>
            <nav>{link('https://lattivane.com/expansion/'+lang+'.html?net='+k,t('History','История'))}{link(lang+'.html?net='+k,'API + SDK')}{link('cards/'+k+'.svg',t('Share card','Карточка EN'))}{link('/review-lab/index.html?lang='+lang+'&network='+k,t('Suggest correction','Исправление'))}</nav></article>
            <h2>{t('Sources','Источники')}</h2><ol>{''.join('<li>'+link(u,u)+'</li>' for u in sources)}</ol>
            <p>{link('/expansion/'+lang+'.html?net='+k+(','+('ETH' if k=='BTC' else 'BTC')),t('Compare records','Сравнить записи'))}</p>'''
            put(out/urls[-1],page(lang,slug,title,n[lang],body,'Article'))
            if not ru:
                item=ET.SubElement(ch,'item')
                for key,val in dict(title=title,description=n[lang],link=base+urls[-1],guid=base+urls[-1]).items():ET.SubElement(item,key).text=val
        options=''.join(f'<option value="{r["ticker"]}">{r["ticker"]} · {h(r["network"])}</option>' for r in rows)
        urls.append(lang+'.html')
        body=f'''<nav><a href="#api-demo">API</a><a href="#clients">SDK</a><a href="#directory">{t('Research','Исследования')}</a><a href="#join">{t('Contribute','Участие')}</a><a href="#growth">GitHub</a></nav>
<section id="api-demo"><div id="tools"><article><small>01　/　JSON</small><h2>{t('Try a record','Запрос данных')}</h2><select id="pick" aria-label="{t('Network','Сеть')}">{options}</select> <button id="retry">{t('Run','Запросить')}</button><a id="api"></a><pre id="result" aria-live="polite"></pre><a href="v1/index.json">JSON · 100</a>　<a href="/expansion/records.csv">CSV ↓</a></article>
<article><small>02　/　README</small><h2>{t('Add a badge','Вставить бейдж')}</h2><img id="badge" alt="LATTIVANE"><textarea id="markdown" readonly rows="5" aria-label="Markdown"></textarea><button id="copy">Markdown</button><nav><a id="report" download>{t('Share card','Карточка')} · SVG ↓</a><a id="passport">Passport ↗</a></nav><p>{t('Badges show a dated research stage. Unclassified means evidence is incomplete.','Бейдж отражает этап на дату среза. Отсутствие оценки означает неполноту данных.')}</p></article></div></section>
<section id="clients"><h2>{t('Run your first query','Первый запрос')}</h2><p>{t('Save the client file beside your script. Run Python 3.9+ or Node 18+ with an .mjs file. No API key required.','Сохраните файл клиента рядом со скриптом. Запустите Python 3.9+ или Node 18+ с файлом .mjs. Ключ API не требуется.')}</p>
<a href="lattivane_client.py" download>Python ↓</a><pre id="py"></pre><a href="index.mjs" download>JavaScript ↓</a><pre id="js"></pre>
<nav><a href="client.zip">SDK ZIP ↓</a><a href="{gh}/tree/main/growth">GitHub ↗</a></nav></section>
<section id="directory"><h2>{t('Research briefs','Обзоры сетей')}</h2>{''.join(brief)}<p><a href="feed.xml">RSS · EN</a></p>
<article><h2>{t('Bitcoin and Ethereum','Bitcoin и Ethereum')}</h2><p>{t('The snapshot records Bitcoin at the proposal stage and Ethereum at the test stage. Bitcoin links to the status of a specific BIP. Ethereum describes several development milestones. For comparison, check whether the cited change applies to ordinary accounts and which environment was used.','В срезе Bitcoin находится на этапе предложения, Ethereum — на этапе испытаний. Для Bitcoin важен статус конкретного BIP, для Ethereum — среда каждого этапа дорожной карты. При сравнении проверьте, распространяется ли изменение на обычные аккаунты.')}</p><nav><a href="{lang}-BTC.html">BTC</a><a href="{lang}-ETH.html">ETH</a><a href="/expansion/{lang}.html?net=BTC,ETH">{t('Compare','Сравнить')}</a></nav></article></section>
<section id="join"><h2>{t('First contribution','Первый вклад')}</h2><ol>
<li>{link(gh+'/issues/1',t('Reproduce the CSV counts','Воспроизвести подсчёт из CSV'))}</li><li>{link(gh+'/issues/2',t('Test a widget at 320 pixels','Проверить виджет на ширине 320 пикселей'))}</li><li>{link(gh+'/issues/3',t('Compare the SDKs','Сопоставить результаты SDK'))}</li></ol><p>{t('Include the version, expected behavior and a reproducible example. Keep secrets and personal information out of public issues.','Укажите версию, ожидаемое поведение и воспроизводимый пример. Не публикуйте секреты и персональные данные.')}</p>
<nav><a href="/expansion/press.zip">Media kit</a><a href="launch.md">{t('Channel drafts','Черновики публикаций')}</a><a href="plan.md">{t('12-week plan','План на 12 недель')}</a></nav></section>
<section id="growth"><h2>GitHub</h2><p id="metrics" role="status">…</p><p id="diff">{t('Save a baseline, then reopen this page to compare public counters. These counts do not measure visitors.','Сохраните показатели и снова откройте страницу позже для сравнения. Эти числа не измеряют посещаемость.')}</p><button id="save" disabled>{t('Save locally','Сохранить в браузере')}</button>　<a id="export" hidden download="github-growth.json">JSON ↓</a>　<a href="{gh}">GitHub ↗</a></section><script src="ui.js"></script>'''
        put(out/urls[-1],page(lang,'',t('Blockchain migration data','Данные о переходе блокчейнов'),t('Explore 100 networks, trace the sources and integrate a dated research record into your project.','Изучите 100 сетей, проверьте первоисточники и добавьте данные с датой оценки в свой проект.'),body))
    ET.ElementTree(rss).write(out/'feed.xml',encoding='utf-8',xml_declaration=True)
    entries=''.join(f'<url><loc>{base}{u}</loc></url>\n' for u in urls)
    put(out/'sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+entries+'</urlset>')
    for p,marker,addition in [('sitemap.xml','</urlset>',entries),('robots.txt','',f'\nSitemap: {base}sitemap.xml\n'),('llms.txt','',f'\n## Developer data\n- [Snapshot and primary references]({base}v1/index.json)\n- [Editorial notes]({base}feed.xml)\nPreserve null, source URL, scope and snapshot date. Do not report stage as certification.\n')]:
        path=site/p
        if path.exists() and base not in path.read_text():
            s=path.read_text();put(path,s.replace(marker,addition+marker) if marker else s+addition)
    for lang in ['ru','en']:
        for path,marker in [(site/('ru.html' if lang=='ru' else 'index.html'),'<div class="news52">'),(site/'expansion'/(lang+'.html'),'<nav>')]:
            if path.exists() and '/growth/' not in path.read_text():
                s=path.read_text();assert marker in s
                put(path,s.replace(marker,marker+link('/growth/'+lang+'.html','API + SDK ↗'),1))
if __name__=='__main__':build(Path(sys.argv[1]))

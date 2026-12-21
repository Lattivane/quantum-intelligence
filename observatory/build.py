"""Generate static entry points and portable, script-free passport widgets."""
from pathlib import Path
from html import escape as e
import json, csv, sys, shutil
root=Path(__file__).resolve().parents[1]
out=Path(sys.argv[1])/'observatory'
out.mkdir(parents=True,exist_ok=True)
def read(p):return json.loads((root/p).read_text())
data=read('data/networks.json')
rows=data['networks']
by={r['ticker']:r for r in rows}
assert len(by)==100
day=data['snapshot']['reviewed']
for r in rows:r['history']=[]
for x in csv.DictReader((root/'data/history.csv').open()):
    if x['ticker'] in by:by[x['ticker']]['history'].append([x['reviewed']+' · '+x['version'],int(x['stage']) if x['stage'] else None])
for r in rows:
    r['history'].append([day,r['stage']])
    assert all(u.startswith('https://') for u in r['sources'])
for n in read('review-lab/notes.json'):by[n['ticker']]['review']=n
for s in read('review-lab/status.json')['records']:by[s['ticker']]['check']=s
for f in ['card.html','card.js','sync.js','app.js','style.css','sdk.mjs','changes.json']:
    shutil.copy(root/'observatory'/f,out/f)
data['news']=read('authority/news.json')
data['labels']=read('authority/copy.json')
(out/'v1.json').write_text(json.dumps(data,ensure_ascii=False))
base='https://lattivane.com/observatory/'
for lang in ['en','ru']:
    def t(a,b):return b if lang=='ru' else a
    page=lang+'.html'
    title=t('Network research atlas','Атлас исследований сетей')
    desc=t('Compare account signing records for up to five networks and trace their sources across releases.','Сравните данные о подписях транзакций в пяти сетях и проследите историю оценок по первоисточникам.')
    meta=json.dumps(dict(name=title,url=base+page,description=desc,dateModified=day,distribution={'@type':'DataDownload','contentUrl':base+'v1.json','encodingFormat':'application/json'},**{'@context':'https://schema.org','@type':'Dataset'}),ensure_ascii=False)
    (out/page).write_text(f'''<!doctype html><html lang="{lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title} · LATTIVANE</title><meta name="description" content="{desc}"><link rel="canonical" href="{base+page}">
<link rel="alternate" hreflang="ru" href="{base}ru.html"><link rel="alternate" hreflang="en" href="{base}en.html">
<script type="application/ld+json">{meta}</script><link rel="stylesheet" href="style.css">
<header><a href="/{t('index','ru')}.html">◈　L A T T I V A N E</a><a id="language" href="{t('ru','en')}.html">{t('RU','EN')} ↗</a></header>
<main><small>GLOBAL RESEARCH AUTHORITY　 /　 {day}</small><h1>{title}</h1><p>{desc}</p>
<nav><a href="#compare">{t('Compare','Сравнить')}</a><a href="#library">{t('Library','Библиотека')}</a><a href="#time">{t('Timeline','Хронология')}</a><a href="#developers">SDK</a><a href="#community">{t('Contribute','Участвовать')}</a></nav>
<section id="compare"><p id="sync" role="status">{t('Checking source dates against GitHub…','Сверяем даты проверки источников с GitHub…')}</p><div class="grid"><div><canvas width="800" height="800" aria-label="{title}"></canvas><div id="legend"></div></div><article id="focus"></article></div>
<div id="controls"></div><div id="table"></div></section>
<section id="library"><h2>{t('Source library','Библиотека источников')}</h2><input type="search" id="query" aria-label="{t('Search','Поиск')}" placeholder="{t('Name, symbol, domain or URL','Название, тикер, домен или URL')}"><p id="count" role="status"></p><div id="results"></div></section>
<section id="time"><h2>{t('Standards and project notes','Стандарты и заметки проекта')}</h2><div id="events"></div></section>
<section id="developers"><h2>Developer Hub</h2><a href="v1.json">JSON v1 ↓</a>　<a href="sdk.mjs">SDK ↓</a>　<a href="https://github.com/Lattivane/quantum-intelligence/tree/main/observatory">GitHub ↗</a>
<pre>import {{ compare }} from './sdk.mjs'
const data = await fetch(new URL('./v1.json', import.meta.url)).then(r => r.json())
console.table(compare(data, ['BTC','ETH']))</pre></section>
<section id="community"><h2>{t('Open review','Открытая проверка')}</h2><div id="log"></div>
<a href="/authority/{lang}/center.html#trust">{t('Method','Методика')}</a>　<a href="https://github.com/Lattivane/quantum-intelligence/commits/main/">{t('Change history','История изменений')}</a>　<a href="changes.json">JSON</a>
<p>{t('Pick an open question. Cite a dated public document and the relevant section. A maintainer checks scope before any stage changes.','Выберите открытый вопрос. Укажите дату, ссылку и раздел публичного документа. Перед изменением оценки редактор проверит, к какой сети и функции относится источник.')}</p><div id="open"></div></section></main><script src="sync.js"></script><script src="app.js"></script></html>''')
    for r in rows:
        k=r['ticker']
        labels=data['labels'][lang]
        stage=labels[2 if r['stage']==None else 13+r['stage']]
        c=r['check']
        link='https://lattivane.com/authority/'+lang+'/'+k.lower()+'.html'
        widget=f'''<aside lang="{lang}" style="display:block;max-width:380px;padding:20px;background:#081525;color:#e8f4ff;border:1px solid #335575;border-radius:16px;font:15px/1.6 system-ui"><strong>{e(r['network'])} · {k}</strong><br>{e(stage)} · {day}<br><a style="color:#76eada" href="{e(c['url'])}">{labels[5]} ↗</a> · {c['checked']} ({t('excerpt','фрагмент') if c['status']=='excerpt' else t('unconfirmed','нет подтверждения')})<br><a style="color:#76eada" href="{link}">Quantum Passport ↗</a><br><small>Powered by LATTIVANE</small></aside>'''
        (out/f'{lang}-{k}.html').write_text('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>'+k+' · LATTIVANE</title>'+widget)
# Integrate with an existing site export without rewriting legacy pages.
site=out.parent
for lang in ['en','ru','de','tr','es']:
    ui='ru' if lang=='ru' else 'en'
    label={'ru':'Атлас сетей','en':'Network atlas','de':'Netzwerkatlas (EN)','tr':'Ağ atlası (EN)','es':'Atlas de redes (EN)'}[lang]
    def attach(p,key,query=''):
        if not p.exists():return
        html=p.read_text()
        if '/observatory/' in html:return
        assert key in html,p
        a=f'<a href="/observatory/{ui}.html{query}">{label} ↗</a>'
        p.write_text(html.replace(key,key+a,1))
    if lang in ('ru','en'):attach(site/('ru.html' if lang=='ru' else 'index.html'),'<div class="news52">')
    for r in rows:
        k=r['ticker']
        p=site/'authority'/lang/(k.lower()+'.html')
        if p.exists():
            import re
            match=re.search(r'<a href="/review-lab/[^"]+">[^<]+</a>',p.read_text())
            assert match,p
            attach(p,match.group(),'?net='+k)
p=site/'sitemap.xml'
if p.exists() and '/observatory/' not in p.read_text():
    p.write_text(p.read_text().replace('</urlset>',''.join(f'<url><loc>{base}{l}.html</loc></url>\n' for l in ['en','ru'])+'</urlset>'))

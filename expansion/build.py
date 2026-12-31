"""Generate a dated, multilingual research release from the observatory export."""
import csv,json,sys,shutil,zipfile
from pathlib import Path
from html import escape as h
from xml.etree import ElementTree as ET
from report import publish
src=Path(__file__).resolve().parent
site=Path(sys.argv[1])
out=site/'expansion'
out.mkdir(parents=True,exist_ok=True)
base='https://lattivane.com/expansion/'
def read(p):return json.loads(p.read_text())
def write(name,s): (out/name).write_text(s,encoding='utf8')
langs={l.split('|')[0]:l.split('|') for l in (src/'lang.txt').read_text().splitlines()}
assert len(langs)==15 and all(len(l)==23 for l in langs.values())
data=read(site/'observatory/v1.json')
rows=data['networks']
scope=dict(l.split('|') for l in (src/'scope.txt').read_text().splitlines())
supp=read(src/'supplement.json')
assert set(scope)=={r['ticker'] for r in rows if r['stage']==None}
assert len(rows)==100 and [sum(r['stage']==n for r in rows) for n in (1,2,3,4,None)]==[41,6,5,1,47]
assert data['snapshot']['reviewed']=='2026-12-18'
for r in rows:
    k=r['ticker']
    r.update(scope=scope.get(k),extra=supp.get(k))
    assert all(u.startswith('https://') for u in r['sources']+([r['extra']] if r['extra'] else []))
payload=dict(schema=1,date='2026-12-18',release='2026-12-21',records=rows,languages=langs,roles=read(src/'roles.json'))
write('records.json',json.dumps(payload,ensure_ascii=False))
with (out/'records.csv').open('w',newline='',encoding='utf8') as f:
    w=csv.writer(f);w.writerow(['ticker','network','stage','snapshot','source','reference_checked','retrieval','scope_note_en','additional_reference'])
    for r in rows:w.writerow([r['ticker'],r['network'],r['stage'],payload['date'],r['check']['url'],r['check']['checked'],r['check']['status'],r['scope'],r['extra']])
publish(out,rows)
shutil.copy(src/'app.js',out/'app.js')
shutil.copy(src.parent/'authority/mark.svg',out/'mark.svg')
shutil.copy(src.parent/'observatory/style.css',out/'style.css')
with (out/'style.css').open('a') as f:f.write("""
#legend span{white-space:normal}#list{max-height:380px;overflow:auto}#list p{margin:0;padding:10px;border-bottom:1px solid #23354d}#focus p{overflow-wrap:anywhere}#focus h2{font-size:clamp(23px,3vw,38px)}#snippet{margin:12px 0}#bar{display:flex;flex-wrap:wrap;gap:12px;align-items:center}#total{font-variant-numeric:tabular-nums}header{padding-bottom:30px}select{max-width:100%}strong{color:#7fe6db}#directory a{display:inline-block;margin:4px 12px 4px 0}#role{margin:14px 0}header img{vertical-align:middle}#query{margin:12px 0}""")
gh='https://github.com/Lattivane/quantum-intelligence'
write('press.txt','''LATTIVANE  /  2026-12-21
LATTIVANE is an independent, AI-assisted project tracking public documentation of post-quantum account signing across blockchain networks. The 18 December snapshot covers 100 networks. Of 53 classified records, six carry a mainnet stage. A further 47 are open. These are documentation counts, not usage rates or a security audit.

LATTIVANE — независимый проект с использованием ИИ. Мы изучаем открытые документы о постквантовой подписи транзакций. В срезе от 18 декабря 100 сетей. Из 53 записей с оценкой у шести указан этап основной сети. По 47 сетям вопрос открыт. Эти числа не измеряют использование и не заменяют аудит.

Citation / Ссылка
LATTIVANE, Network atlas, snapshot 2026-12-18, edition 2026-12-21.
https://lattivane.com/expansion/en.html
https://lattivane.com/expansion/ru.html
Corrections / Исправления
https://github.com/Lattivane/quantum-intelligence/issues
Use the supplied mark for attribution. Do not imply endorsement.
''')
with zipfile.ZipFile(out/'press.zip','w',zipfile.ZIP_DEFLATED) as z:
    for name in ['press.txt','mark.svg','ru.pdf','en.pdf','records.csv']:z.write(out/name,name)
for lang,l in langs.items():
    def t(en,ru):return ru if lang=='ru' else en
    alt=''.join(f'<link rel="alternate" hreflang="{k}" href="{base}{k}.html">' for k in langs)
    options=''.join(f'<option value="{k}" {"selected" if k==lang else ""}>{v[1]}</option>' for k,v in langs.items())
    steps=''.join(f'<option value="{i}">{l[i+4]}</option>' for i in range(5))
    desc=f'{l[3]} · 100 / 53 · {l[16]} × 47 · {l[20]} 2026-12-18'
    dataset_desc=f'{l[2]} · {desc} · {l[21]}'
    assert 50<=len(dataset_desc)<=5000, (lang,len(dataset_desc))
    meta={'@context':'https://schema.org','@type':'Dataset','name':'LATTIVANE · '+l[2],'description':dataset_desc,'url':base+lang+'.html','inLanguage':lang,'dateModified':'2026-12-21','creator':{'@type':'Organization','name':'LATTIVANE'},'distribution':[{'@type':'DataDownload','contentUrl':base+'records.'+ext,'encodingFormat':mime} for ext,mime in [('csv','text/csv'),('json','application/json')]]}
    directory=''.join(f'<a href="{lang}.html?net={r["ticker"]}">{h(r["network"])} · {l[4+(r["stage"] or 0)]}</a>' for r in rows)
    write(lang+'.html',f'''<!doctype html><html lang="{lang}" dir="{'rtl' if lang=='ar' else 'ltr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{l[2]} · {l[3]} | LATTIVANE</title><meta name="description" content="{desc}"><meta property="og:title" content="{l[2]} · LATTIVANE"><meta property="og:description" content="{desc}">
<link rel="canonical" href="{base}{lang}.html">{alt}<link rel="alternate" hreflang="x-default" href="{base}en.html"><link rel="alternate" type="application/rss+xml" href="rss.xml" title="LATTIVANE"><link rel="stylesheet" href="style.css"><script type="application/ld+json">{json.dumps(meta,ensure_ascii=False)}</script></head>
<body><header><a href="/{'index' if lang=='en' else lang}.html"><img width="32" height="32" src="mark.svg" alt="">　L A T T I V A N E</a><select aria-label="Language" id="language">{options}</select></header>
<main><small>GLOBAL EXPANSION　/　{l[20]}　2026-12-18</small><h1>{l[2]}</h1>
<p>{l[3]}　·　100　/　{l[4]}　47　/　{l[7]}　5　/　{l[8]}　1</p>
<nav><a href="#compare">{l[11]}</a><a href="#desk">{l[19]}</a><a href="#report">{l[17]}</a><a href="rss.xml">RSS</a><a href="#press">Media</a></nav>
<section id="compare"><div class="grid"><div><canvas width="800" height="800" aria-label="{l[2]}"></canvas><div id="legend"></div></div><article><select id="pick" aria-label="{l[14]}"></select><div id="focus"></div>
<details><summary>{l[12]} · HTML</summary><textarea id="snippet" rows="4" dir="ltr" readonly aria-label="HTML"></textarea><button id="copy">{l[12]}</button></details></article></div>
<select id="add" aria-label="{l[11]}"></select><div id="table"></div></section>
<section id="desk"><small>INSTITUTIONAL DASHBOARD · EN / RU</small><h2>{l[19]}</h2>
<select id="role" aria-label="Role"><option>{l[18]}</option><option>{t('Bank','Банк')}</option><option>{t('Exchange','Биржа')}</option><option>{t('Research','Исследование')}</option></select><p id="guidance"></p>
<input id="query" type="search" aria-label="{l[19]}" placeholder="{l[14]} · BTC · {l[9]}"><div id="bar"><select id="group" aria-label="{l[3]}"><option value="*">{l[18]}</option>{steps}</select><strong id="total" role="status"></strong><a id="download" download="selection.csv">CSV ↓</a></div><div id="list"></div></section>
<section id="report"><h2>{l[17]}</h2><p>{l[21]}</p><nav><a href="ru.pdf">PDF · RU</a><a href="en.pdf">PDF · EN</a><a href="records.csv">CSV · 100</a><a href="records.json">JSON</a><a href="rss.xml">RSS</a><a href="/observatory/{t('en','ru')}.html">Review · SDK</a></nav>
<details id="directory"><summary>{l[14]} · 100</summary>{directory}</details></section>
<section id="press"><h2>Media kit</h2><nav><a href="press.zip">ZIP ↓</a><a href="press.txt">EN / RU</a><a href="mark.svg">SVG</a><a href="{gh}">GitHub ↗</a></nav>
<p>{t('Public repository','Публичный репозиторий')} · <strong id="public">—</strong></p><p>{t('Atlas loads in this browser only','Открытия атласа только в этом браузере')} · <span id="local">—</span> <button id="reset">{t('Reset','Сбросить')}</button></p></section></main><script src="app.js"></script></body></html>''')
    home=site/('index.html' if lang=='en' else lang+'.html')
    for p in [home,site/'observatory'/(lang+'.html')]:
        if not p.exists():continue
        s=p.read_text()
        if '/expansion/' in s:continue
        marker='<nav>' if p.parent!=site else ('<div class="news52">' if lang in ['en','ru'] else '<main>')
        assert marker in s,p
        p.write_text(s.replace(marker,marker+f'<a style="display:inline-block;padding:10px 16px;color:#7fe6db" href="/expansion/{lang}.html">{l[2]} · 3.0 ↗</a>',1))
rss=ET.Element('rss',version='2.0');channel=ET.SubElement(rss,'channel')
for key,val in dict(title='LATTIVANE Research',link=base+'en.html',description='Dated editorial releases and source checks').items():ET.SubElement(channel,key).text=val
items=read(src.parent/'observatory/changes.json')+[dict(date='2026-12-21',en='Multilingual atlas and review of 47 open questions',ru='Атлас на 15 языках и обзор 47 открытых вопросов')]
from email.utils import format_datetime
from datetime import datetime,timezone
for i,a in reversed(list(enumerate(items))):
    item=ET.SubElement(channel,'item')
    for key,val in dict(title=a['en'],description=a['ru'],link=base+'en.html' if i==len(items)-1 else 'https://lattivane.com/observatory/en.html#community',pubDate=format_datetime(datetime.fromisoformat(a['date']).replace(tzinfo=timezone.utc),usegmt=True)).items():ET.SubElement(item,key).text=val
    ET.SubElement(item,'guid',isPermaLink='false').text='lv-'+a['date']+'-'+str(i)
ET.ElementTree(rss).write(out/'rss.xml',encoding='utf-8',xml_declaration=True)
p=site/'sitemap.xml'
if p.exists() and base not in p.read_text():p.write_text(p.read_text().replace('</urlset>',''.join(f'<url><loc>{base}{l}.html</loc></url>\n' for l in langs)+'</urlset>'))
p=site/'llms.txt'
if p.exists() and base not in p.read_text():p.write_text(p.read_text()+f'''
## Network atlas edition 2026-12-21
- [Scope and citation]({base}press.txt)
- [Records]({base}records.json)
- [Release feed]({base}rss.xml)
Snapshot 2026-12-18. Null means unclassified. Stages 1 to 4 mean proposal, test, mainnet option and mainnet default. 6 of 53 classified. 47 unresolved. Reference retrieval is independent of evidence quality. Do not infer use or security certification.
''')

"""Generate the authority site. Run after tools/adoption.py on the same output."""
from pathlib import Path
import json
import re
import sys
import shutil
from html import escape as h
from zipfile import ZipFile, ZIP_DEFLATED

SRC=Path(__file__).resolve().parents[1]/'authority'
BASE='https://lattivane.com/authority/'
GH='https://github.com/Lattivane/quantum-intelligence'
REVIEW='2026-12-21'


def load(p):
    return json.loads(p.read_text(encoding='utf8'))


def write(p,s):
    p.parent.mkdir(parents=True,exist_ok=True)
    p.write_text(s,encoding='utf8')


def records(feed):
    labels=load(SRC/'copy.json')['en']
    entries=feed['records'].copy()
    expected={'eip155-'+str(x['id']) for x in load(SRC/'evm.json')}
    if expected!={x['slug'] for x in entries if x['slug'].startswith('eip155-')}:
        raise ValueError('Rebuild with tools/adoption.py before generating passports')
    ids=set()
    for a in entries:
        slug=a['slug']
        if not re.fullmatch('[a-z0-9-]+',slug) or slug in ids:raise ValueError(slug)
        ids.add(slug)
        s=a['stage']
        candidate=a.get('candidate',False)
        if candidate and s is not None:raise ValueError(slug)
        label=labels[3 if candidate else 2 if s is None else 13+s]
        rank=None if s is None else 1+sum(x['stage'] is not None and x['stage']>s for x in entries)
        day=(REVIEW if slug.startswith('eip155-') else feed['registry_date']) if candidate else feed['snapshot']['reviewed']
        if not all(u.startswith('https://') for u in a['sources']):raise ValueError(slug)
        yield dict(id='LV-'+slug.upper(),slug=slug,name=a['network'],symbol=a['ticker'],chain=a.get('chain',''),
                   date=day,stage=s,candidate=candidate,label=label,rank=rank,history=a['timeline'],sources=a['sources'],
                   note=labels[18] if candidate else a.get('question') or 'The stage concerns documented account authorization only. Check the linked material for eligibility and wallet requirements.',
                   url=BASE+'en/'+slug+'.html')


def shell(lang,slug,title,body,card=False):
    langs=load(SRC/'copy.json')
    url=BASE+lang+'/'+slug+'.html'
    alternatives=''.join(f'<link rel="alternate" hreflang="{k}" href="{BASE}{k}/{slug}.html">' for k in [*langs,'x-default']).replace('/x-default/','/en/')
    nav=''.join(f'<a lang="{k}" href="../{k}/{slug}.html">{k.upper()}</a>' for k in langs if k!=lang)
    meta='<meta name="robots" content="noindex">' if card else alternatives
    header='' if card else f'<nav><a href="/"><img src="../mark.svg" width="32" height="32" alt="">LATTIVANE</a><a href="index.html">{langs[lang][19]}</a><a href="/lab.html#home">3D Lab</a>{nav}</nav>'
    obj=json.dumps(dict(name=title,url=url,inLanguage=lang,**{'@context':'https://schema.org','@type':'WebPage'})).replace('<','\\u003c')
    return f'''<!doctype html><html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{h(title)} · LATTIVANE</title><meta name="description" content="{h(title)} · {langs[lang][8]}">
<link rel="canonical" href="{url}">{meta}<meta property="og:title" content="{h(title)}"><meta property="og:image" content="https://lattivane.com/icon-512.png">
<script type="application/ld+json">{obj}</script><link rel="stylesheet" href="../style.css"><script defer src="../ui.js"></script></head>
<body class="{'card' if card else 'page'}"><main>{header}{body}</main></body></html>'''


def status(r,l):
    return l[3 if r['candidate'] else 2 if r['stage'] is None else 13+r['stage']]


def profile(out,r,lang,l):
    slug=r['slug']
    url=BASE+lang+'/'+slug+'.html'
    ident=r['id']+'　/　'+r['date']
    name=h(r['name'])
    state=status(r,l)
    qr=f'<img width="160" style="height:auto" src="../files/{slug}.svg" alt="QR · {r["id"]}">'
    title=r['name']+' · Quantum Passport · '+r['id']
    card=f'<section>{qr}<small>{ident}</small><h1>{name}</h1><strong>{state}</strong><p>{l[8]}</p><a target="_blank" rel="noopener" href="{url}">◈ LATTIVANE ↗</a></section>'
    write(out/lang/('card-'+slug+'.html'),shell(lang,slug,title,card,True))
    iframe=f'<iframe src="{BASE}{lang}/card-{slug}.html" title="{h(title)}" width="100%" height="380" loading="lazy" style="border:0"></iframe><a href="{url}">LATTIVANE · {h(r["id"])}</a>'
    line=''.join(f'<div class="record"><small>{a["release"]}</small><span>{l[12] if not a["tracked"] else status(dict(a,candidate=False),l)}</span></div>' for a in r['history'])
    refs=''.join(f'<p><a href="{h(u)}" rel="noreferrer">{h(u)} ↗</a></p>' for u in r['sources'])
    note=l[18] if r['candidate'] else l[4]
    detail=h(r['chain'] or r['symbol'])
    terminal='ru' if lang=='ru' else 'en'
    compare='Сравнить в терминале' if lang=='ru' else 'Terminal Pro'
    review=''
    if not r['candidate']:
        label='Проверить источник' if lang=='ru' else 'Review source'
        review=f'<a href="/review-lab/index.html?lang={terminal}&amp;network={r["symbol"]}">{label} ↗</a>'
    body=f'''<header class="hero"><div><small>QUANTUM PASSPORT　 /　 {r['id']}</small><h1>{name}</h1>
<p>{l[0]} · {detail}<br>{l[9]} · {r['date']}</p><h2>{state}</h2><p>{note}</p>
<div class="line"><a class="cta" href="../files/{slug}.pdf" download>{l[10]} ↓</a><a href="../files/{slug}.json">JSON</a><a href="/plus/index.html?lang={terminal}&amp;compare={slug}#terminal">{compare} ↗</a>{review}</div></div>
<aside><a href="../files/{slug}.svg">{qr}</a><p>{l[21]}</p></aside></header>
<p>{l[8]}</p><section><h2>{l[6]}</h2>{line or l[7]}</section><section><h2>{l[5]} · {len(r['sources'])}</h2>{refs}</section>
<section><details><summary>{l[11]}</summary><textarea readonly id="code" aria-label="HTML">{h(iframe)}</textarea><button data-copy="code">{l[11]}</button> <a href="card-{slug}.html">Card ↗</a></details>
<a href="{GH}/issues/new?template=evidence.md&amp;title=Evidence%20{r['id']}">GitHub · {r['id']} ↗</a></section>'''
    write(out/lang/(slug+'.html'),shell(lang,slug,title,body))


def hub(out,rows,lang,l):
    ru=lang=='ru'
    def t(en,r):return r if ru else en
    labels={'en':'Search','ru':'Поиск','tr':'Ara','de':'Suche','es':'Buscar'}
    ranked=[r for r in rows if r['rank']]
    names=[l[19],l[1],l[2],l[3]]
    options=''.join(f'<option value="{v}">{n}</option>' for v,n in zip(['all','rank','unknown','candidate'],names))
    cards=[]
    for r in sorted(rows,key=lambda a:(a['rank'] or (800 if a['candidate'] else 700),a['name'])):
        key=h(' '.join([r['name'],r['id'],r['symbol'],r['chain']]).lower())
        group='rank' if r['rank'] else 'candidate' if r['candidate'] else 'unknown'
        rank='#'+str(r['rank'])+'　' if r['rank'] else ''
        cards.append(f'''<article data-group="{group}" data-key="{key}" {'data-rank' if rank else ''}><small>{r['id']}</small><a href="{r['slug']}.html"><b>{h(r['name'])} ↗</b></a><span>{rank}{status(r,l)}</span><small>{r['date']}</small></article>''')
    other='ru' if ru else 'en'
    body=f'''<header><small>GLOBAL AUTHORITY &amp; GROWTH　/　{REVIEW}</small><h1>Quantum Passport</h1>
<p>{len(rows)} · {l[19]}　/　{len(ranked)} · {l[1]}　/　{sum(r['candidate'] for r in rows)} · {l[3]}</p>
<div class="line"><a class="cta" href="/review-lab/index.html?lang={other}">{t('Try a review','Проверить источник')} ↗</a><a href="btc.html">Bitcoin ↗</a><a href="../{other}/center.html#news">{t('News','Новости')}</a><a href="../{other}/center.html#trust">Trust Center</a><a href="../{other}/center.html#dev">Developer Hub</a><a href="../{other}/center.html#media">Media Kit</a><a href="../{other}/center.html#community">Community</a></div>
<p>{l[8]} {t('Equal stages share a rank. The numbering only reflects documented deployment.','Одинаковый этап даёт одинаковое место. Порядок отражает только документированную стадию внедрения.') if lang in ('ru','en') else ''}</p></header>
<div id="rank" class="line"><input id="query" type="search" aria-label="{labels[lang]}" placeholder="{labels[lang]} · BTC, ETH, LV-…"><select aria-label="{l[1]}" id="filter">{options}</select><output id="count">{len(rows)}</output></div><div class="grid" id="cards">{''.join(cards)}</div>'''
    write(out/lang/'index.html',shell(lang,'index','Quantum Passport · '+l[19],body))


def center(out,lang,rows):
    ru=lang=='ru'
    def t(en,r):return r if ru else en
    news=''.join(f'<article><small>{a[0]} · {a[2]}</small><h2>{a[1]}</h2><p>{a[4 if ru else 3]}</p><a href="{a[5]}">{t("Source","Источник")} ↗</a></article>' for a in load(SRC/'news.json'))
    checks=load(SRC/'checks.json')
    count=sum(x['excerpt'] for x in checks)
    retry=', '.join(x['slug'] for x in checks if not x['excerpt'])
    body=f'''<header><small>LATTIVANE　/　{REVIEW}</small><h1>{t('Research center','Центр исследований')}</h1>
<div class="line"><a class="cta" href="index.html#rank">{t('Deployment ranking','Этапы внедрения')}</a><a href="#news">News</a><a href="#trust">Trust</a><a href="#dev">API</a><a href="#media">Media Kit</a><a href="#community">Community</a></div></header>
<section id="news"><h2>{t('Research news','Новости исследований')}</h2><a id="channel" href="/{'ru-' if ru else ''}global.html">{t('Weekly review','Еженедельный обзор')} ↗</a><p id="summary"></p>
<p>{t('Ethereum shows the update date. Other cards show when the sources were checked.','У Ethereum указана дата новости, у остальных карточек — дата проверки документа.')}</p><div class="grid">{news}</div></section>
<section id="trust"><h2>Trust Center</h2><a href="/review-lab/index.html?lang={lang}#monitor">{t('Source log','Журнал источников')} ↗</a><p>{t('Stage 4 is the documented default, 3 is an option, 2 is a test deployment, 1 is a proposal and 0 means no documented initiative. Same-stage records share rank. Unknowns and candidates have no rank.','Этап 4 означает применение по умолчанию, 3 — опцию, 2 — тестовое внедрение, 1 — план, 0 — отсутствие сведений об инициативе. При равном этапе места совпадают. Кандидаты и записи без оценки не ранжируются.')}</p>
<p>{t('The date on each passport identifies the underlying snapshot. The registry does not confirm current operation. No security score or external audit is implied.','Дата паспорта относится к срезу данных. Реестры не подтверждают текущую работу сети. Паспорта не содержат оценки безопасности и не означают внешний аудит.')}</p>
<p>{t('Additional retrieval pass','Дополнительная проверка ссылок')} · {REVIEW} · {count}/{len(checks)} {t('excerpts retrieved for the original 47 open records and 50 candidates. A single sampled URL cannot establish adoption.','фрагментов получено для 47 открытых записей и первых 50 кандидатов. По одному фрагменту нельзя подтвердить внедрение.')}</p>
<details><summary>{t('Retrieval unconfirmed','Загрузка не подтверждена')}</summary>{retry}</details>
<p>{t('Review log: HASH was classified as a proposal on 18 December. The 21 December source pass changed no stages. The current directory includes 100 additional EVM chain IDs outside the index.','Журнал изменений. 18 декабря HASH получил этап «План». 21 декабря этапы не менялись. В каталог добавлены 100 идентификаторов EVM вне индекса.')}</p>
<div class="line"><a href="../checks.json">JSON</a><a href="{GH}/blob/main/METHODOLOGY.md">{t('Method','Методика')}</a><a href="{GH}/issues/new?template=evidence.md">{t('Submit correction','Предложить исправление')}</a><a href="/research-desk.html?lang={lang}">{t('History','История')}</a></div></section>
<section id="dev"><h2>Developer Hub</h2><p>{t('Use the unique ID. Symbols may repeat. The static JSON catalog is refreshed at publication.','Используйте идентификатор паспорта. Тикеры могут совпадать. JSON обновляется при публикации.')}</p>
<div class="line"><a href="../catalog.json">catalog.json</a><a href="../files/btc.json">BTC JSON</a><a href="../sdk.mjs">SDK</a><a href="/plus/index.html?lang={lang}#api">API Explorer</a><a href="{GH}/blob/main/AUTHORITY.md">GitHub</a></div>
<pre>import {{ passports }} from '/authority/sdk.mjs'
const data = await fetch('/authority/catalog.json').then(r =&gt; r.json())
const btc = passports(data).get('LV-BTC')</pre><a href="btc.html">{t('Get the embed code from a passport','Код для вставки доступен в паспорте')} ↗</a></section>
<section id="media"><h2>Media Kit</h2><img src="../mark.svg" width="82" height="82" alt="LATTIVANE">
<p>{t('Use the original mark in its original proportions. Ink, lime and white.','Сохраняйте исходные пропорции знака. Палитра — тёмно-синий, лаймовый и белый.')} #0B1722 · #D4FC73 · #FFFFFF</p><div class="line"><a class="cta" href="../media.zip">Media Kit ↓</a><a href="../mark.svg" download>SVG</a><a href="../whitepaper.pdf">Whitepaper 2.0 · EN</a><a href="../partners.pdf">{t('Partner deck','Презентация')} · EN</a></div></section>
<section id="community"><h2>{t('Research community','Сообщество исследователей')}</h2><p>{t('Choose one record. Verify a dated primary document and explain which account type it covers. Another contributor can reproduce the review before a stage changes. Keep secrets and personal data out of public issues.','Выберите паспорт, найдите датированный первоисточник и укажите тип аккаунта. Другой участник сможет повторить проверку до обновления этапа. Не отправляйте секреты и личные данные в публичные обсуждения.')}</p>
<div class="line"><a href="{GH}/issues/new?template=starter.md">{t('First contribution','Первый вклад')} ↗</a><a href="{GH}/blob/main/CONTRIBUTING.md">{t('Guide','Правила')}</a><a href="../community.md" download>{t('Outreach drafts and pilot plan','Черновики и план продвижения')} ↓</a></div></section>'''
    page=shell(lang,'center','LATTIVANE · Research Center',body)
    page=re.sub('<link rel="alternate" hreflang="(de|es|tr)"[^>]+>|<a lang="(de|es|tr)"[^>]+>.*?</a>','',page)
    write(out/lang/'center.html',page)


def create(root,with_pdf=True):
    feed=load(root/'plus/feed.json')
    out=root/'authority'
    out.mkdir(parents=True,exist_ok=True)
    for name in ['ui.js','style.css','sdk.mjs','embed.js','mark.svg','news.json','checks.json','community.md']:
        shutil.copyfile(SRC/name,out/name)
    rows=list(records(feed))
    langs=load(SRC/'copy.json')
    write(out/'catalog.json',json.dumps(dict(schema=1,records=rows),ensure_ascii=False))
    for r in rows:
        for code in ('en','ru','tr'):
            page=root/'gri'/code/(r['slug']+'.html')
            dest=f"/authority/{code}/{r['slug']}.html"
            html=page.read_text(encoding="utf8")
            if dest not in html:
                write(page,html.replace('</nav>',f'<a href="{dest}">Quantum Passport ↗</a></nav>',1))
    from review_status import check, LAB
    check()
    for name in ['index.html','review.js','review.css','notes.json','status.json']:
        write(root/'review-lab'/name,(LAB/name).read_text(encoding='utf8'))
    urls=[]
    if with_pdf:
        from passport_pdf import passport,publication
        publication(out/'whitepaper.pdf','Whitepaper 2.0',load(SRC/'brief.json'))
        publication(out/'partners.pdf','Partner briefing',load(SRC/'deck.json'),True)
        with ZipFile(out/'media.zip','w',ZIP_DEFLATED) as z:
            for n in ['mark.svg','whitepaper.pdf','partners.pdf','community.md']:
                z.write(out/n,n)
    for r in rows:
        write(out/'files'/(r['slug']+'.json'),json.dumps(r,ensure_ascii=False,indent=2))
        if with_pdf:passport(out/'files',r)
    for lang,l in langs.items():
        hub(out,rows,lang,l)
        urls.append(BASE+lang+'/index.html')
        if lang in ('en','ru'):
            center(out,lang,rows)
            urls.append(BASE+lang+'/center.html')
        for r in rows:
            profile(out,r,lang,l)
            urls.append(BASE+lang+'/'+r['slug']+'.html')
    write(out/'sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join(f'<url><loc>{u}</loc></url>' for u in urls)+'</urlset>')


if __name__=='__main__':
    create(Path(sys.argv[1] if len(sys.argv)>1 else 'bundle'))

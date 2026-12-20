"""Generate bilingual network records and reports using reviewed local files."""
import json
import sys
from datetime import date, timedelta
from html import escape as h
from pathlib import Path
from history_diff import releases
from research import DATA, render

SRC = DATA.parent / 'global'
HOST = 'https://lattivane.com'
REPO = 'https://github.com/Lattivane/quantum-intelligence'
LANG = ('en', 'ru')
LABELS = [
 ['Outside coverage','Unclassified','No initiative documented','Proposal','Test deployment','Mainnet option','Mainnet default'],
 ['Вне выборки','Нет оценки','Нет данных об инициативе','План','Тестовое внедрение','Опция в основной сети','По умолчанию в основной сети']]


def write(path, body):
    path.parent.mkdir(parents=True, exist_ok=True)
    if not isinstance(body, str):
        body = json.dumps(body, ensure_ascii=False, indent=2) + '\n'
    path.write_text(body, encoding='utf8')


def build(root):
    if (DATA/'research.json').read_text(encoding='utf8') != render():
        raise ValueError('Regenerate research.json')
    doc = json.loads((DATA/'networks.json').read_text(encoding='utf8'))
    rows, meta = doc['networks'], doc['snapshot']
    day = meta['reviewed']
    due = (date.fromisoformat(day)+timedelta(days=30)).isoformat()
    context = json.loads((SRC/'context.json').read_text(encoding='utf8'))
    questions = {}
    for line in (SRC/'questions.txt').read_text(encoding='utf8').splitlines():
        key, en, ru = line.split('|',2)
        questions[key] = (en,ru)
    history = list(releases())
    out, api = root/'gri', root/'api/gri/v1'
    for name in ['ui.js','style.css','lab.js']:
        write(out/name, (SRC/name).read_text(encoding='utf8'))
    write(api/'context.json',context)
    queue = []
    profiles = []
    for row in rows:
        key = row['ticker']
        path = key.lower()
        trail = []
        for release, group in history:
            v = group.get(key)
            trail.append(dict(release=release,tracked=v is not None,stage=int(v) if v else None))
        if trail[-1]['stage'] != row['stage'] or not trail[-1]['tracked']:
            raise ValueError(key)
        if row['question']:
            queue.append(dict(ticker=key,question=row['question'],sources=row['sources']))
        profile = dict(row, schema=1, reviewed=day, timeline=trail, context=context.get(key,[]))
        write(api/(path+'.json'),profile)
        profiles.append(profile)
    write(api/'review-queue.json',dict(schema=1,reviewed=day,review_due=due,open=queue))
    write(api/'index.json',dict(schema=1,snapshot=meta,profiles=[r['ticker'].lower()+'.json' for r in rows]))
    urls=[]
    for i, lang in enumerate(LANG):
        def t(a,b):
            return b if i else a

        def label(item):
            return LABELS[i][0 if not item.get('tracked',True) else 1 if item['stage'] is None else item['stage']+2]

        def links(entries):
            return ''.join(f'<p><a href="{h(u)}">{h(name)} ↗</a></p>' for name,u in entries)

        def page(slug,title,desc,body):
            alt=LANG[1-i]
            def url(code):
                return f'/gri/{code}/{slug}.html'
            canonical=HOST+url(lang)
            urls.append(canonical)
            tags=''.join(f'<link rel="alternate" hreflang="{code}" href="{HOST+url(code)}">' for code in LANG)
            orb=''.join(f'<i style="--z:{angle}deg"></i>' for angle in range(0,180,15))
            write(out/lang/(slug+'.html'),f'''<!doctype html><html lang="{lang}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>{h(title)} · LATTIVANE</title>
<meta name="description" content="{h(desc)}"><link rel="canonical" href="{canonical}">{tags}
<link rel="alternate" hreflang="x-default" href="{HOST+url('en')}">
<link rel="stylesheet" href="../style.css"><script defer src="../ui.js"></script></head><body><main>
<nav><a href="{HOST}/{t('','ru.html')}">◈ LATTIVANE</a><a href="index.html">{t('Networks','Сети')}</a>
<a href="{HOST}/research-desk.html?lang={lang}">{t('Dashboard','Панель')}</a><a href="{HOST}/lab.html#home">3D Lab</a>
<a href="{url(alt)}" lang="{alt}">{alt.upper()}</a></nav>
<header><div><small>GLOBAL RESEARCH INTELLIGENCE　/　<time id="date" datetime="{day}">{day}</time></small>
<h1>{h(title)}</h1><p>{h(desc)}</p></div><div><div class="orb" id="orb" aria-hidden="true">{orb}</div>
<button id="motion-gri" aria-pressed="false">{t('Pause','Пауза')}</button></div></header>
<p id="due" hidden>{t('Snapshot is at least 30 days old. Check for newer evidence.','Срезу не менее 30 дней. Проверьте обновления источников.')}</p>
{body}<p>{t('Records describe documented authorization options. They do not measure asset security.','Записи отражают документированные способы подписи транзакций. Они не оценивают безопасность активов.')}</p>
<p><a href="{REPO}/blob/main/METHODOLOGY.md">{t('Methodology','Методика')}</a>　·　<a href="{REPO}/blob/main/GLOBAL.md">GitHub ↗</a></p>
</main></body></html>''')

        tiles=[]
        report=[f'# LATTIVANE · {day}',t('Network / documented stage','Сеть / документированный этап')]
        for r in profiles:
            k=r['ticker']
            slug=k.lower()
            title=f"{r['network']} ({k})"
            q=r['question'] or ''
            if i and k in questions and questions[k][0]==q:
                q=questions[k][1]
            status=label(r)
            tiles.append(f'''<a class="tile" data-key="{h(title.lower())}" data-stage="{r['stage']}" href="{slug}.html"><b>{h(k)}</b>{h(r['network'])}<span>{status}</span></a>''')
            trail=[]
            lines=[f'# {title} · {day}',status,q,t('## History','## История')]
            for j,item in enumerate(r['timeline']):
                release=item['release']
                badge=release.split('@')[-1] if '@' in release else release
                text=release+' · '+label(item)
                if j and label(r['timeline'][j-1])!=label(item):
                    text=release+' · '+label(r['timeline'][j-1])+' → '+label(item)
                lines.append('- '+text)
                code=item['stage'] if item['stage'] is not None else '?' if item['tracked'] else '–'
                trail.append(f'<button title="{h(text)}" aria-label="{h(text)}" aria-pressed="{str(j==len(history)-1).lower()}"><b>{code}</b>{badge}</button>')
            lines.extend([t('## References','## Источники')]+['- '+u for u in r['sources']])
            if r['context']:
                lines.extend([t('## Background only','## Справочные материалы')]+['- '+a+' '+b for a,b in r['context']])
            lines.extend([HOST+f'/gri/{lang}/{slug}.html',t('Documentary snapshot only. No security assurance.','Срез документации. Без гарантий безопасности.')])
            write(out/lang/(slug+'.md'),'\n\n'.join(lines)+'\n')
            report.append(f'- [{title}]({HOST}/gri/{lang}/{slug}.html) · {status} '+q)
            extra=''
            if r['context']:
                extra=f"<section><h2>{t('Further reading','Справочные материалы')}</h2>{context['checked']} · {t('Separate from the stage assessment','Не влияют на оценку этапа')}{links(r['context'])}</section>"
            body=f'''<div class="line"><a class="cta" download href="{slug}.md">{t('Download report','Скачать отчёт')} · MD</a>
<a href="/api/gri/v1/{slug}.json">JSON ↗</a><a href="{REPO}/issues/new?template=evidence.md&amp;title=Evidence%20{k}">{t('Submit evidence','Предложить источник')} ↗</a></div>
<section><h2>{t('Release history','История по версиям')}</h2><p>{t('Select a release. ? = unclassified, – = outside coverage.','Выберите выпуск. ? — нет оценки, – — вне выборки.')}</p>
<div class="trail">{''.join(trail)}</div><div id="detail" aria-live="polite">{h(text)}</div></section>
<section><h2>{t('Source register','Реестр источников')} · {len(r['sources'])}</h2>
<p>{h(q)}</p>{links([(u,u) for u in r['sources']])}</section>{extra}'''
            page(slug,title,t('Transaction authorization','Подпись транзакций')+' · '+title+' · '+status+' · '+day,body)
        write(out/lang/'report.md','\n\n'.join(report)+'\n')
        options=''.join(f'<option value="{v}">{LABELS[i][j+1]}</option>' for j,v in enumerate([None,0,1,2,3,4]))
        body=f'''<div class="line"><a class="cta" href="report.md" download>{t('Download overview','Скачать обзор')} · MD</a>
<a href="/api/gri/v1/index.json">API ↗</a><a href="/api/gri/v1/review-queue.json">{t('Review queue','Очередь проверки')} ↗</a>
<a href="/gri/developer.zip">SDK ↓</a></div>
<section><details><summary>{t('Standards and project updates','Стандарты и новости проектов')} · {context['checked']}</summary>
<p>{t('Background only. These references do not establish deployment.','Справочные ссылки. Сами по себе они не подтверждают внедрение.')}</p>{links(context['standards']+context['BTC']+context['ETH'])}</details></section>
<div class="line"><input type="search" aria-label="{t('Network','Сеть')}" placeholder="BTC, Ethereum…" id="query"><select id="stage" aria-label="{t('Stage','Этап')}"><option value="">{t('All stages','Все этапы')}</option>{options}</select>
<small aria-live="polite" id="count"></small></div><div class="grid">{''.join(tiles)}</div>'''
        page('index',t('Network directory','Каталог сетей'),t('Networks','Сетей')+f" · {len(rows)}   /   "+t('Open questions','Открытых вопросов')+f' · {len(queue)}',body)
    write(out/'sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join(f'<url><loc>{u}</loc></url>' for u in urls)+'</urlset>')
    from zipfile import ZipFile, ZIP_DEFLATED
    with ZipFile(out/'developer.zip','w',ZIP_DEFLATED) as z:
        for name in ['sdk/gri.py','sdk/global.mjs','sdk/global.d.mts','GLOBAL.md']:
            z.write(DATA.parent/name,name)
        for file in api.glob('*.json'):
            z.write(file,'api/gri/v1/'+file.name)


if __name__ == '__main__':
    build(Path(sys.argv[1] if len(sys.argv)>1 else 'build'))

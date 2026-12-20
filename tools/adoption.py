"""Rebuild the public adoption bundle after the GRI export."""
import json
import sys
import re
from pathlib import Path
from html import escape as e
from datetime import date
from global_build import build, DATA, HOST, write

SRC = DATA.parent/'plus'
LANG = ['en','ru','tr']
STAGES = ['Girişim belgelenmedi','Öneri','Test ortamı','Ana ağda seçenek','Ana ağda varsayılan']


def create(root):
    build(root)
    out = root/'plus'
    for name in ['index.html','app.js','style.css','registry.json','review.json','sdk.mjs']:
        write(out/name,(SRC/name).read_text(encoding='utf8'))
    write(out/'app.js',(SRC/'app.js').read_text(encoding='utf8').replace('./sdk.mjs','./sdk.js?v=passport1'))
    write(out/'sdk.js',(SRC/'sdk.mjs').read_text(encoding='utf8'))
    def read(path):
        return json.loads(path.read_text(encoding='utf8'))
    doc = read(DATA/'networks.json')
    meta = doc['snapshot']
    rows = doc['networks']
    archive = read(DATA/'catalog.json')
    research = read(DATA/'research.json')
    registry = read(SRC/'registry.json')
    review = read(SRC/'review.json')
    if len({r['chain'] for r in registry}) != len(registry):
        raise ValueError('Duplicate chain ID')
    base = {r['ticker']:r for r in rows}
    for c in review['checks']:
        if c['url'] not in base[c['ticker']]['sources']:
            raise ValueError('Refresh review inputs')
    profile = root/'api/gri/v1'
    for r in rows:
        r['slug']=r['ticker'].lower()
        r['timeline']=read(profile/(r['slug']+'.json'))['timeline']
    candidates=[]
    for r in registry:
        if not re.fullmatch('[a-z0-9-]+',r['id']):
            raise ValueError(r['id'])
        candidates.append(dict(ticker=r['symbol'],network=r['name'],slug='registry-'+r['id'],
                               chain=r['chain'],stage=None,candidate=True,
                               sources=[r['registry'],r['assets'],*r['links']],timeline=[]))
    for r in read(DATA.parent/'authority/evm.json'):
        if type(r['id']) is not int or r['id']<=0:
            raise ValueError('Invalid EIP-155 chain ID')
        candidates.append(dict(network=r['name'],ticker=r['symbol'],slug='eip155-'+str(r['id']),
                               chain='eip155:'+str(r['id']),stage=None,candidate=True,
                               sources=[r['ref'],r['directory'],*r['links']],timeline=[]))
    for r in rows+candidates:
        r['passport_id']='LV-'+r['slug'].upper()
    if len({r['passport_id'] for r in rows+candidates})!=len(rows+candidates):
        raise ValueError('Duplicate passport ID')
    total_urls = len({u for r in rows+candidates for u in r['sources']})
    bundle = dict(schema=1,snapshot=meta,registry_date='2026-12-21',records=rows+candidates,
                  releases=archive['archive']+archive['snapshots'],unique_urls=total_urls,
                  transitions=research['transitions'],review=review)
    write(out/'feed.json',bundle)
    month=meta['reviewed'][:7]
    failed=', '.join(c['ticker'] for c in review['checks'] if c['result']=='unconfirmed')
    flags=', '.join(c['ticker'] for c in review['checks'] if c['keyword'])
    report=f"""# LATTIVANE · {month} · interim review / промежуточный обзор

Snapshot / Срез {meta['reviewed']} · {meta['classified']} / {meta['total']} classified / классифицировано.
Mainnet / Основная сеть {meta['mainnet']} / {meta['classified']} ({meta['percent']}%).
Registry candidates / Кандидаты {len(candidates)}. Excluded from the index / Вне индекса.

## Documentary review / Проверка документов · {review['date']}

One source per open question, excerpts only / По одной ссылке на вопрос, проверены фрагменты.
Retrieval unconfirmed / Не удалось подтвердить загрузку: {failed}.
Keywords for review / Требуют проверки по ключевым словам: {flags}.

Telos Zero is a separate test environment. Telos EVM remains open.
Тестовая среда Telos Zero не подтверждает поддержку в Telos EVM.
https://telos.net/posts/telos-zero-quantum-testnet

NIST project / Публикации NIST: https://csrc.nist.gov/projects/post-quantum-cryptography
No automatic stage changes / Оценки автоматически не менялись.

## Latest transition / Последнее изменение
"""
    for c in research['transitions'][-1]['changes']:
        report+=f"\n- {c['ticker']} · {c['event']} · {c['before'] or '?'} → {c['after'] or '?'}\n"
    if any(c['ticker']=='HASH' for c in research['transitions'][-1]['changes']) and meta['reviewed']=='2026-12-18':
        report+='\nHASH · 2026-12-09 · The migration plan described a future account default. This supports a proposal only. План описывает будущие настройки аккаунтов, поэтому зафиксирована стадия плана.\n'+base['HASH']['sources'][0]+'\n'
    report+='\n## Review log / Журнал\n'
    for c in review['checks']:
        report+=f"\n- {c['ticker']} · {c['result']} · {c['url']}"
    write(out/'monthly.md',report)
    write(out/'release.md',f"# LATTIVANE · {month} · draft\n\n{len(rows)} indexed records + {len(candidates)} candidates. {total_urls} distinct reference URLs across both collections.\n\n"+report)
    urls=[]
    for r in rows+candidates:
        slug=r['slug']
        ident=r.get('chain',r['ticker'])
        title=r['network']+' · '+ident
        candidate=bool(r.get('candidate'))
        day=bundle['registry_date'] if candidate else meta['reviewed']
        for i,lang in enumerate(LANG):
            def t(*args):
                return args[i]
            def path(code):
                return '/gri/'+code+'/'+slug+'.html'
            url=HOST+path(lang)
            links=''.join(f'<link rel="alternate" hreflang="{code}" href="{HOST+path(code)}">' for code in LANG)
            tags=f'<meta property="og:type" content="article"><meta property="og:title" content="{e(title)}"><meta property="og:url" content="{url}"><meta property="og:image" content="{HOST}/icon-512.png"><meta name="twitter:card" content="summary">'
            obj={'@context':'https://schema.org','@type':'WebPage','name':title,'url':url,'inLanguage':lang,'dateModified':day,'citation':r['sources']}
            tags+='<script type="application/ld+json">'+json.dumps(obj).replace('<','\\u003c')+'</script>'
            file=root/path(lang).lstrip('/')
            if not candidate and i<2:
                html=file.read_text(encoding='utf8').replace('</head>',tags+f'<link rel="alternate" hreflang="tr" href="{HOST+path("tr")}"></head>')
                html=html.replace('</nav>',f'<a href="{path("tr")}">TR</a><a href="/plus/index.html?lang={lang}#terminal">Terminal Pro</a></nav>')
                write(file,html)
                continue
            urls.append(url)
            status=t('Registry candidate · excluded from the index','Кандидат из реестра · вне индекса','Kayıt adayı · endeks dışında') if candidate else ('Sınıflandırılmadı' if r['stage'] is None else STAGES[r['stage']])
            question=t('Which account signing options are documented for this chain ID?','Какие способы подписи транзакций документированы для этого идентификатора сети?','Bu ağ kimliği için hangi işlem imzalama seçenekleri belgelenmiş?') if candidate else ''
            nav=''.join(f'<a href="{path(code)}">{code.upper()}</a>' for code in LANG)
            refs=''.join(f'<p><a href="{e(u)}">{e(u)}</a></p>' for u in r['sources'])
            history=[a['release']+' · '+('Kapsam dışı' if not a['tracked'] else 'Belirsiz' if a['stage'] is None else STAGES[a['stage']]) for a in r['timeline']]
            hist='<details><summary>Geçmiş</summary>'+'<br>'.join(history)+'</details>' if history else ''
            note=t('Registry links establish identity only.','Ссылки из реестра служат для идентификации сети.','Kayıt bağlantıları yalnızca ağı tanımlar.') if candidate else 'Bu kayıt bir güvenlik garantisi değildir.'
            write(file,f'''<!doctype html><html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)} · LATTIVANE</title><meta name="description" content="{e(title)} · {status} · {day}">
<link rel="canonical" href="{url}">{links}<link rel="alternate" hreflang="x-default" href="{HOST+path('en')}">{tags}<link rel="stylesheet" href="../style.css"></head>
<body><main><nav><a href="/plus/index.html?lang={lang}#terminal">◈ LATTIVANE</a>{nav}</nav><header><div><small>{day} · {e(ident)}</small><h1>{e(r['network'])}</h1><strong>{status}</strong><p>{question}</p></div></header>
<a download class="cta" href="{slug}.md">{t('Report','Отчёт','Rapor')} ↓</a><section>{hist}<h2>{t('Sources','Источники','Kaynaklar')}</h2>{note}{refs}</section></main></body></html>''')
            write(file.with_suffix('.md'),'\n\n'.join(['# '+title,day,status,question,note,*history,*r['sources'],url]))
    for lang in LANG[:2]:
        p=root/'gri'/lang/'index.html'
        write(p,p.read_text(encoding='utf8').replace('</nav>',f'<a href="/plus/index.html?lang={lang}#terminal">Terminal Pro · {len(rows+candidates)}</a></nav>'))
    write(out/'sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join(f'<url><loc>{u}</loc></url>' for u in [HOST+'/plus/index.html']+urls)+'</urlset>')


if __name__=='__main__':
    create(Path(sys.argv[1] if len(sys.argv)>1 else 'build'))

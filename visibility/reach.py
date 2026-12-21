"""Run after visibility/build.py against a site export."""
from pathlib import Path
import re,sys,json
from html import escape
import xml.etree.ElementTree as ET
root=Path(sys.argv[1])
out=root/'visibility'
url='https://lattivane.com/visibility/'
gh='https://github.com/Lattivane/quantum-intelligence'
names=dict(en='English',ru='Русский',ar='العربية',tr='Türkçe',es='Español',fr='Français',de='Deutsch',pt='Português')
copy={
'ar':['ما الذي توثقه 100 شبكة؟','من بين 47 شبكة غير مصنفة، تحتوي 43 على أكثر من رابط. قد تكرر الروابط المعلومة نفسها. التصنيفات تصف الوثائق ولا تقيس أمان الشبكات.','غير مصنفة|مقترح|نشر تجريبي|خيار على الشبكة الرئيسية|الوضع الافتراضي على الشبكة الرئيسية','افتح قائمة المتابعة','جرّب التقرير الجماعي مجاناً','راجع البيانات','التقرير الكامل'],
'tr':['100 blok zincirinin belgeleri ne gösteriyor?','Sınıflandırılmamış 47 kaydın 43’ünde birden çok bağlantı var. Bunlar aynı iddiayı tekrarlayabilir. Aşamalar belgeleri özetler ve güvenlik puanı değildir.','Sınıflandırılmamış|Öneri|Test ortamı|Ana ağda isteğe bağlı|Ana ağda varsayılan','İzleme listesini aç','Ücretsiz ekip raporu','Verileri incele','Tam rapor'],
'es':['¿Qué documentan 100 cadenas de bloques?','De las 47 fichas sin clasificar, 43 incluyen varios enlaces. Pueden repetir la misma afirmación. Las etapas resumen la documentación y no miden la seguridad.','Sin clasificar|Propuesta|Despliegue de prueba|Opción en la red principal|Por defecto en la red principal','Abrir lista de seguimiento','Informe gratuito para equipos','Revisar los datos','Informe completo'],
'fr':['Que documentent 100 blockchains ?','Sur 47 fiches non classées, 43 contiennent plusieurs liens. Ceux-ci peuvent reprendre la même affirmation. Ces étapes décrivent la documentation sans mesurer la sécurité.','Non classé|Proposition|Déploiement de test|Option sur le réseau principal|Par défaut sur le réseau principal','Ouvrir la liste de suivi','Rapport gratuit pour les équipes','Vérifier les données','Rapport complet'],
'de':['Was dokumentieren 100 Blockchains?','43 der 47 nicht eingeordneten Einträge enthalten mehrere Links. Diese können dieselbe Aussage wiederholen. Die Stufen beschreiben die Dokumentation und bewerten keine Sicherheit.','Nicht eingeordnet|Vorschlag|Testbetrieb|Optional im Hauptnetz|Standard im Hauptnetz','Beobachtungsliste öffnen','Kostenloser Teambericht','Daten prüfen','Vollständiger Bericht'],
'pt':['O que documentam 100 blockchains?','Dos 47 registos por classificar, 43 incluem vários links. Podem repetir a mesma afirmação. As etapas resumem a documentação sem avaliar a segurança.','Sem classificação|Proposta|Implementação de teste|Opção na rede principal|Predefinição na rede principal','Abrir lista de acompanhamento','Relatório gratuito para equipas','Verificar dados','Relatório completo']}
alts=''.join(f'<link rel="alternate" hreflang="{k}" href="{url}{k}">' for k in [*names,'']).replace('hreflang=""','hreflang="x-default"')
nav='<nav id="editions" style="gap:18px;padding:18px 0">'+''.join(f'<a lang="{k}" href="/visibility/{k}">{v}</a>' for k,v in names.items())+'</nav>'
def page(k,title,desc,body):
 direction='rtl' if k=='ar' else 'ltr'
 return f'''<!doctype html><html lang="{k or 'en'}" dir="{direction}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{title} · LATTIVANE</title><meta name="description" content="{desc}"><meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><link rel="canonical" href="{url}{k}">{alts}<link rel="stylesheet" href="/adoption/style.css"><style>h1{{font-size:clamp(34px,6vw,64px);letter-spacing:normal}}article b{{color:#80eadc;font-size:23px}}article{{justify-content:space-between}}section a{{display:block;padding:9px 0}}a{{overflow-wrap:anywhere}}</style></head><body><main><nav><a href="/">◈ LATTIVANE</a><a href="{gh}">GitHub ↗</a></nav><header><small>FIELD NOTES / 2026-12-18</small><h1>{title}</h1><p>{desc}</p></header>{body}</main></body></html>'''
(out/'index.html').write_text(page('','Post-quantum migration across 100 blockchains','Choose a language. Full research notes in English and Russian, with six translated summaries.',nav+'<section><a href="snapshot.json">JSON · 100 records ↓</a><a href="/weekly.xml">Weekly RSS ↗</a></section>'))
for k,(title,desc,labels,watch,team,review,full) in copy.items():
 bars=''.join(f'<article><div>{label}</div><b>{n}</b></article>' for label,n in zip(labels.split('|'),[47,41,6,5,1]))
 body=f'''<section>{bars}</section><section><a href="/visibility/en">{full} · EN ↗</a><a href="snapshot.json">{review} · JSON ↓</a><a href="/adoption/en#list=BTC,ETH,SOL">{watch} · EN ↗</a><a href="/international/en">{team} · EN ↗</a><a href="{gh}/issues/8">GitHub · EN ↗</a></section>'''
 (out/(k+'.html')).write_text(page(k,title,desc,body+nav))
for k,home in [('en','index.html'),('ru','ru.html')]:
 p=out/(k+'.html')
 s=re.sub('<link rel="alternate" hreflang="[^"]+" href="[^"]+">','',p.read_text())
 s=re.sub('<nav id="editions".*?</nav>','',s)
 s=s.replace('</head>',alts+'</head>').replace('</main>',nav+'</main>')
 s=s.replace(url+k+'.html',url+k).replace('href="ru.html"','href="/visibility/ru"').replace('href="en.html"','href="/visibility/en"')
 p.write_text(s)
 p=root/home
 p.write_text(p.read_text().replace('/visibility/'+k+'.html','/visibility/'+k))
p=root/'sitemap.xml'
s=re.sub(r'<url><loc>https://lattivane.com/visibility/[^<]*</loc></url>\s*','',p.read_text())
p.write_text(s.replace('</urlset>',''.join(f'<url><loc>{url}{k}</loc></url>\n' for k in ['',*names])+'</urlset>'))
assert len(json.loads((out/'snapshot.json').read_text())['records'])==100
assert len([e for e in ET.parse(p).iter() if (e.text or '').startswith(url)])==9

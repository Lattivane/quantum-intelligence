from pathlib import Path
from html import escape as h
import json,sys,shutil
root=Path(sys.argv[1])
out=root/'brief'
out.mkdir(exist_ok=True)
gh='https://github.com/Lattivane/quantum-intelligence'
base='https://lattivane.com/brief/'
data=json.loads((root/'visibility/snapshot.json').read_text())
rows={r['ticker']:r for r in data['records']}
assert len(rows)==100 and data['snapshot']=='2026-12-18'
for file in ['brief.js','print.css']:shutil.copy(Path(__file__).with_name(file),out)
for lang in ['en','ru']:
 def t(a,b):return b if lang=='ru' else a
 other=t('ru','en')
 title=t('What can your team verify?','Что может проверить ваша команда?')
 label=t('Sample report','Образец отчёта')
 intro=t('Compare three public records before planning a migration. Print the example for free or build a list for your team.','Сравните три публичные записи перед планированием перехода. Бесплатно распечатайте пример или составьте свой список.')
 cards=''
 for k in ['BTC','ETH','SOL']:
  r=rows[k]
  e=r['editorial']
  assert e['url'].startswith('https://')
  stage={1:t('Proposal','Предложение'),2:t('Test deployment','Тестовое внедрение')}[r['stage']]
  cards+=f'<article><div><small>{k} / {stage}</small><h3>{h(r["network"])}</h3><p>{h(e[lang])}</p><a class="source" href="{h(e["url"])}">{h(e["section"])} ↗</a> · {e["reviewed"]}</div></article>'
 plans=[
 ('FREE','$0','Free export','Бесплатная выгрузка','Choose up to ten networks and download the existing report.','Выберите до десяти сетей и скачайте действующий отчёт.'),
 ('BRIEF','$49','Individual brief','Персональный отчёт','One question, up to three networks, dated references and open questions.','Один вопрос, до трёх сетей, датированные ссылки и открытые вопросы.'),
 ('TEAM','$299','Team report','Отчёт команды','Up to ten networks, a source table and a checklist for a second reviewer.','До десяти сетей, таблица источников и список проверок для коллеги.'),
 ('PRO',t('$19/month','$19 в месяц'),'Pro research digest','Дайджест Pro','Curated changes and a monthly summary. Current Pro tools stay free.','Отбор изменений и сводка за месяц. Нынешние инструменты Pro остаются бесплатными.'),
 ('API',t('$49/month','$49 в месяц'),'API support','Поддержка API','Help integrating the public JSON feed. Existing JSON access stays free.','Помощь с подключением публичного JSON. Действующий доступ остаётся бесплатным.'),
 ('ENTERPRISE',t('From $1,000/month','От $1 000 в месяц'),'Ongoing team review','Регулярные обзоры для компаний','Recurring reports with an agreed scope for banks or exchanges.','Серия отчётов для банков и бирж по согласованному списку тем.'),
 ('RESEARCH','—','University collaboration','Университетам','Reproduce the sample and document one disagreement.','Повторите подсчёт по выборке и опишите одно расхождение.'),
 ('PARTNER','—','Partners and investors','Партнёрам и инвесторам','Review the project, data limitations and pilot goals. No investment solicitation.','Изучите проект, ограничения данных и цели пилота. Предложения инвестировать нет.')]
 options=''.join(f'<option value="{code}">{h(t(en,ru))} · {price}</option>' for code,price,en,ru,_,_ in plans)
 offers=''.join(f'<article><div><b>{t(en,ru)} · {price}</b><p>{t(a,b)}</p></div></article>' for code,price,en,ru,a,b in plans)
 roles=t(['Bank','Exchange','Developer'],['Банк','Биржа','Разработчик'])
 questions=t(['Ask which custody product and release are covered by a dated public statement.','Request separate public references for deposit and withdrawal support.','Record the SDK version and link a reproducible integration example.'],['Уточните, какой продукт хранения и какую версию охватывает опубликованное заявление.','Запросите отдельные публичные подтверждения для ввода и вывода средств.','Укажите версию SDK и ссылку на воспроизводимый пример интеграции.'])
 roleopts=''.join(f'<option value="{v}">{n}</option>' for n,v in zip(roles,questions))
 page=f'''<!doctype html><html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{label} · LATTIVANE</title><meta name="description" content="{intro}"><link rel="canonical" href="{base}{lang}"><link rel="alternate" hreflang="en" href="{base}en"><link rel="alternate" hreflang="ru" href="{base}ru"><link rel="stylesheet" href="/adoption/style.css"><link rel="stylesheet" href="print.css"><script defer src="brief.js"></script></head><body><main>
<nav><a href="{t('/','/ru.html')}">◈ LATTIVANE</a><a href="#interest">{t('Feedback','Опрос')}</a><a href="{base}{other}">{other.upper()}</a></nav>
<header><small>LATTIVANE / QUANTUM READINESS · 2026-12-18</small><h1>{title}</h1><p>{intro}</p><a href="/international/{lang}">{t('Choose your networks','Выбрать свои сети')} ↗</a></header>
<section><h2>{label} · BTC / ETH / SOL</h2><p>{t('The catalog records one proposal and two tests. These entries alone do not establish that a specific product supports production use.','В каталоге отмечены одно предложение и два тестовых внедрения. Этих записей недостаточно, чтобы подтвердить поддержку в конкретном продукте.')}</p>
<label>{t('Team','Команда')} <select id="role">{roleopts}</select></label><p id="question" aria-live="polite">{questions[0]}</p>{cards}
<p>{t('Public documentation review only. No audit or certification.','Обзор открытой документации. Без аудита и сертификации.')}</p>
<button id="print">{t('Print or save PDF','Печать или сохранение в PDF')}</button></section>
<section class="screen" id="interest"><small>02 / {t('DEMAND SURVEY','ОПРОС')}</small><h2>{t('Which option would you use?','Какой вариант вам подходит?')}</h2>
<p>{t('Proposed prices in USD. Paid options are under consideration. No orders, payment or subscription.','Предварительные цены в долларах США. Платные услуги обсуждаются. Заказ, оплата и подписка не оформляются.')}</p>
<details><summary>{t('Compare all options','Сравнить все варианты')}</summary>{offers}</details>
<label>{t('Your preference','Ваш выбор')}<select id="choice">{options}</select></label>
<p id="info"></p><p>{t('Copy the response and post it as a public comment on GitHub if you wish. Never include contact, wallet or confidential information. Nothing is sent automatically.','При желании скопируйте ответ и оставьте его публичным комментарием на GitHub. Не добавляйте контакты, данные кошелька и закрытые сведения. Автоматической отправки нет.')}</p>
<textarea id="reply" aria-label="{t('Public reply','Публичный ответ')}" readonly></textarea><button id="copy">{t('Copy response','Скопировать ответ')}</button> <a href="{gh}/issues/13">{t('Open public survey','Открыть опрос на GitHub')} ↗</a><output id="result"></output></section>
<section class="screen"><small>03 / PARTNERS</small><h2>{t('Test the evidence together','Совместная проверка данных')}</h2><p>{t('The catalog covers 100 networks. Of 47 unclassified entries, 43 contain multiple links. We invite independent replication and a seven-day team pilot. Participation and willingness to pay are measured separately.','В каталоге 100 сетей. Из 47 записей без классификации у 43 есть несколько ссылок. Приглашаем повторить исследование или провести семидневный пилот. Участие и готовность платить учитываем отдельно.')}</p>
<a href="/visibility/{lang}">{t('Research','Исследование')} ↗</a> · <a href="{gh}/issues/6">{t('Free pilot','Бесплатный пилот')} ↗</a> · <a href="{gh}/tree/main/pilot">{t('Partner guide','Партнёрам')} ↗</a></section></main></body></html>'''
 for code,_,_,_,a,b in plans:page=page.replace(f'value="{code}"',f'value="{code}" data-info="{h(t(a,b))}"')
 (out/(lang+'.html')).write_text(page)
 for path in [root/t('index.html','ru.html'),root/'international'/(lang+'.html'),root/t('pro.html','ru-pro.html')]:
  s=path.read_text()
  link=f'<a href="/brief/{lang}">{label} ↗</a>'
  marker='<a href="/international/'+lang+'.html">' if path.name in ['index.html','ru.html'] and path.parent==root else '<main>'
  assert marker in s
  if link not in s:path.write_text(s.replace(marker,link+marker if marker!='<main>' else marker+link,1))
 p=root/'sitemap.xml'
 s=p.read_text()
 if base+lang+'<' not in s:p.write_text(s.replace('</urlset>',f'<url><loc>{base}{lang}</loc></url>\n</urlset>'))

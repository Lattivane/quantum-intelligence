from pathlib import Path
import shutil,sys
site=Path(sys.argv[1])
out=site/'adoption'
out.mkdir(exist_ok=True)
for f in ('app.js','style.css'):
 shutil.copy(Path(__file__).with_name(f),out/f)
base='https://lattivane.com/adoption/'
gh='https://github.com/Lattivane/quantum-intelligence'
for l in ['ru','en']:
 ru=l=='ru'
 def t(a,b):return b if ru else a
 other=t('ru','en')
 pre=t('','ru-')
 title=t('Track post-quantum migration across 100 blockchains','Переход на постквантовую криптографию в 100 блокчейнах')
 desc=t('Compare public documentation, track changes and share a research brief without connecting a wallet.','Сравнивайте документацию сетей, отслеживайте изменения и делитесь отчётом без подключения кошелька.')
 label=t('My watchlist','Мои сети')
 html=f'''<!doctype html><html lang="{l}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{title} · LATTIVANE</title><meta name="description" content="{desc}"><link rel="canonical" href="{base}{l}.html"><link rel="alternate" hreflang="ru" href="{base}ru.html"><link rel="alternate" hreflang="en" href="{base}en.html"><link rel="alternate" type="application/rss+xml" href="/{pre}weekly.xml"><link rel="stylesheet" href="style.css"><script defer src="app.js"></script>
<main><nav><a href="{t('/','/ru.html')}">◈ LATTIVANE</a><a href="#api">API</a><a id="lang" href="{other}.html">{other.upper()}</a></nav>
<header><small>QUANTUM PORTFOLIO / 01</small><h1>{label}</h1><p>{desc}</p></header>
<section><h2>{t('Watchlist','Список наблюдения')}</h2><label>{t('Network','Сеть')} <select id="pick"></select></label> <button disabled id="add">{t('Add','Добавить')}</button>
<p id="status" role="status">{t('Loading…','Загрузка…')}</p><div id="rows"></div>
<button id="save">{t('Save on device','Сохранить на устройстве')}</button> <button id="share">{t('Copy link','Скопировать ссылку')}</button> <a id="report" download="LATTIVANE.txt">↓ TXT</a>
<p>{t('A shared link contains only tickers and opens current data. Save to acknowledge changes. Alerts appear on return.','В ссылке только тикеры. Получатель увидит актуальную версию данных. Сохраните список, чтобы подтвердить изменения. Оповещения появятся при следующем открытии.')}</p>
<output id="message"></output></section>
<section><small>02 / WEEKLY</small><h2>{t('Weekly review','Еженедельный обзор')}</h2><p id="weekly"></p><a href="/{pre}global.html">{t('Read review','Открыть обзор')} ↗</a> · <a href="/{pre}weekly.xml">RSS</a></section>
<section id="api"><small>03 / DEVELOPER</small><h2>API Playground</h2><p>{t('Choose a network above to request its public JSON.','Выберите сеть выше и запросите публичный JSON.')}</p><code id="url"></code><button id="run">GET</button><pre id="result" aria-live="polite"></pre>
<img id="badge" alt="LATTIVANE"><label>GitHub Markdown<textarea readonly id="md"></textarea></label><a href="{gh}/issues">{t('Contribute','Задачи для разработчиков')} ↗</a></section>
<section><small>04 / ENTERPRISE</small><h2>{t('Free team pilot','Бесплатный пилот для команд')}</h2><p>{t('Choose a role and export your list with a review question per network. Share public feedback only.','Выберите роль и выгрузите список с вопросами по каждой сети. В отзывах указывайте только публичные сведения.')}</p>
<select aria-label="Role" id="role"><option>{t('Bank','Банк')}</option><option>{t('Exchange','Биржа')}</option><option>{t('Developer','Разработчик')}</option></select><p id="summary"></p><a download="pilot.txt" id="pilot">↓ {t('Team brief','Отчёт команды')}</a> · <a href="{gh}/issues/6">{t('Join on GitHub','Принять участие на GitHub')}</a></section>
<footer>{t('Documentation stages are not security ratings. Local activity on this device only.','Этапы по документации не являются оценками безопасности. Активность только на этом устройстве.')} <p id="stats"></p><button id="clear">{t('Erase local list and counters','Удалить список и счётчики')}</button></footer></main></html>'''
 (out/(l+'.html')).write_text(html)
 home=site/t('index.html','ru.html')
 link=f'<a href="/adoption/{l}.html">{label} ↗</a>'
 for page,mark in [(home,'<div class="news52">'),(site/'international'/(l+'.html'),'<main>')]:
  s=page.read_text()
  assert mark in s
  if link not in s:page.write_text(s.replace(mark,mark+link,1))
 sitemap=site/'sitemap.xml'
 s=sitemap.read_text()
 if base+l+'.html' not in s:sitemap.write_text(s.replace('</urlset>',f'<url><loc>{base}{l}.html</loc></url>\n</urlset>'))

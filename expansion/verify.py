import sys,json,csv,zipfile,re
from pathlib import Path
from xml.etree import ElementTree as ET
out=Path(sys.argv[1])/'expansion'
d=json.loads((out/'records.json').read_text())
assert len(list(csv.DictReader((out/'records.csv').open())))==len(d['records'])==100
assert len(ET.parse(out/'rss.xml').findall('.//item'))==4
assert zipfile.ZipFile(out/'press.zip').testzip() is None
for lang in d['languages']:
    html=(out/(lang+'.html')).read_text()
    assert html.count('hreflang=')==16
    assert 'dir="rtl"' in html if lang=='ar' else 'dir="ltr"' in html
    assert json.loads(re.search(r'application/ld\+json">(.*?)</script>',html)[1])['inLanguage']==lang
    for name in re.findall(r'(?:href|src)="([^"]+)"',html):
        if name.startswith(('https:','#')):continue
        p=(out.parent/name[1:] if name.startswith('/') else out/name.split('?')[0])
        if name.startswith('/') and not (out.parent/'index.html').exists():continue
        assert p.exists(),p
if (out.parent/'sitemap.xml').exists():ET.parse(out.parent/'sitemap.xml')
print('RSS, JSON-LD, CSV, archive and local links OK')

from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit,unquote
from collections import Counter
import json,sys
root=Path(sys.argv[1]).resolve()
bad=Counter();count=0;view=0
class Page(HTMLParser):
 def handle_starttag(self,tag,attrs):
  global count,view
  a=dict(attrs)
  if tag=='meta' and a.get('name')=='viewport':view+=1
  for key in ['href','src','poster']:
   value=a.get(key)
   if not value:continue
   u=urlsplit(value)
   if u.scheme not in ['','http','https'] or u.netloc not in ('','lattivane.com') or not u.path:continue
   target=(root if u.path.startswith('/') or u.netloc else p.parent)/unquote(u.path.lstrip('/'))
   if target.is_dir():target=target/'index.html'
   count+=1
   if not target.is_file():bad[(str(p.relative_to(root)),value)]+=1
pages=list(root.rglob('*.html'))
for p in pages:Page().feed(p.read_text(errors='replace'))
print('Pages, paths, viewport tags, missing',len(pages),count,view,sum(bad.values()))
print(Counter(v for k,v in bad).most_common(15))
Path('audit-log.json').write_text(json.dumps(list(bad)))

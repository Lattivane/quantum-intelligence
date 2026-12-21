"""Check static files by default. Use --live to verify public pages after deployment."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin,urlsplit
from urllib.request import urlopen
import sys
langs='en ru ar tr es fr de pt'.split()
origin='https://lattivane.com'
base=origin+'/visibility/'
root=Path(sys.argv[1] if len(sys.argv)>1 else 'dist')
class Links(HTMLParser):
 def __init__(self):
  super().__init__()
  self.links=[]
  self.alt={}
  self.canonical=[]
  self.lang=None
 def handle_starttag(self,tag,attrs):
  d=dict(attrs)
  if tag=='html':self.lang=d.get('lang')
  if d.get('hreflang'):self.alt[d['hreflang']]=d['href']
  if d.get('rel')=='canonical':self.canonical.append(d['href'])
  if tag in ('a','script','link'):self.links.append(d.get('href') or d.get('src'))
def check(path):
 target=urljoin(origin,path)
 if str(root)=='--live':
  with urlopen(target,timeout=20) as r:
   assert r.status==200 and r.url==target.removesuffix('.html'),(target,r.url)
   data=r.read().decode()
 else:
  file=root/path.lstrip('/')
  if file.is_dir():file=file/'index.html'
  elif not file.suffix:file=file.with_suffix('.html')
  data=file.read_text()
 k=path.split('/')[-1].removesuffix('.html')
 h=Links()
 h.feed(data)
 assert h.lang==(k or 'en') and h.canonical==[base+k],path
 assert h.alt=={**{l:base+l for l in langs},'x-default':base},path
 for link in h.links:
  u=urlsplit(urljoin(target,link))
  if u.hostname!='lattivane.com' or str(root)=='--live':continue
  p=root/u.path.lstrip('/')
  if p.is_dir():p=p/'index.html'
  elif not p.suffix:p=p.with_suffix('.html')
  assert p.is_file(),p
for p in ['',*langs,'ru.html','en.html']:check('/visibility/'+p)
print('Verified nine routes and both legacy links')

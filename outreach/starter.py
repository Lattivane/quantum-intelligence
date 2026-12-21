"""Run python3 starter.py for a local summary, or add --live to download a new catalog."""
import json,sys
from pathlib import Path
from urllib.request import urlopen
if '--live' in sys.argv:
    with urlopen('https://lattivane.com/ecosystem/catalog.json',timeout=15) as f:
        doc=json.load(f)
else:
    doc=json.loads(Path(__file__).with_name('catalog.json').read_text(encoding='utf8'))
rows=doc['records']
assert doc['schema']==1 and len(rows)==len({r['id'] for r in rows})
indexed=[r for r in rows if not r['candidate']]
assert not any(r['stage'] is not None for r in rows if r['candidate'])
print('Snapshot',doc['snapshot'])
print('Indexed',len(indexed),'Classified',sum(r['stage'] is not None for r in indexed),'Candidates',len(rows)-len(indexed))

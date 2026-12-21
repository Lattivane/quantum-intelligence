"""Print a watchlist from the public catalog or a local JSON export."""
import json,sys
from pathlib import Path
from urllib.request import urlopen

def select(data,ids):
    if data.get('schema')!=1:raise ValueError('Expected schema 1')
    rows={x['id']:x for x in data['records']}
    if len(rows)!=len(data['records']):raise ValueError('Duplicate passport')
    return [rows[k.upper()] for k in ids]

if __name__=='__main__':
    if len(sys.argv)>1 and sys.argv[1]!='-':
        data=json.loads(Path(sys.argv[1]).read_text(encoding='utf8'))
    else:
        with urlopen('https://lattivane.com/ecosystem/catalog.json',timeout=15) as res:data=json.load(res)
    for r in select(data,sys.argv[2:] or ['LV-BTC','LV-ETH']):
        print(r['id'],r['name'],r['label'],r['date'],r['sources'][0],sep=' | ')

"""Read the LATTIVANE v1 static API with Python's standard library."""
import json
import re
from urllib.request import urlopen

ROOT = 'https://lattivane.com/growth/v1/'

def ticker(value):
    if not isinstance(value,str) or not re.fullmatch(r'[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*',value.strip()):
        raise ValueError('Invalid network symbol')
    return value.strip().upper()

def network(symbol, read=urlopen):
    key = ticker(symbol)
    with read(ROOT + key + '.json', timeout=10) as response:
        row = json.load(response)
    if not isinstance(row,dict) or row.get('schema')!=1 or row.get('ticker')!=key:
        raise ValueError('Unexpected record')
    stage = row.get('stage',-1)
    if stage is not None and (type(stage) is not int or stage not in range(5)):
        raise ValueError('Invalid stage')
    if not isinstance(row.get('snapshot'),str) or not re.fullmatch(r'[0-9]{4}-[0-9]{2}-[0-9]{2}',row['snapshot']):
        raise ValueError('Missing snapshot')
    urls=row.get('sources')
    if not isinstance(urls,list) or not urls or not all(isinstance(u,str) and u.startswith('https://') for u in urls):
        raise ValueError('Invalid sources')
    return row

def compare(symbols,read=urlopen):
    if not isinstance(symbols,(list,tuple)) or not 1<=len(symbols)<=5:
        raise ValueError('Choose 1–5 networks')
    if len(set(map(ticker,symbols)))!=len(symbols):
        raise ValueError('Duplicate network')
    rows=[network(s,read) for s in symbols]
    if len({r['snapshot'] for r in rows})!=1:
        raise ValueError('Mixed snapshots')
    return rows

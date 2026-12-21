"""Reproduce the 18 December snapshot counts without network access."""
from pathlib import Path
import csv
from collections import Counter
with Path(__file__).with_name('records.csv').open(encoding='utf8') as f:
    rows=list(csv.DictReader(f))
assert len(rows)==len({r['ticker'] for r in rows})==100
counts=Counter(r['stage'] for r in rows)
assert counts=={'unknown':47,'proposal':41,'testing':6,'optional':5,'default':1}
urls=[u for r in rows for u in r['sources'].split(' ')]
assert all(u.startswith('https://') for u in urls)
assert len(urls)==274 and len(set(urls))==261
print(counts, len(urls),len(set(urls)))

"""Reproduce the dated LATTIVANE index with Python 3.9+ and no dependencies."""
import csv
import json
import re
import sys
from collections import Counter
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
TABLE = ROOT / 'data/2026-12-18.csv'
FIELDS = ['ticker', 'network', 'stage', 'source_urls', 'open_question']


def extract(snapshot, questions):
    doc = json.loads(Path(snapshot).read_text(encoding='utf-8'))
    if doc['reviewed'] != '2026-12-18':
        raise ValueError('Wrong snapshot date')
    pending = {}
    for line in Path(questions).read_text(encoding='utf-8').splitlines():
        key, question, _ = line.split('|', 2)
        if key in pending:
            raise ValueError('Duplicate question ' + key)
        pending[key] = question
    rows = []
    for row in sorted(doc['rows'], key=lambda x: x['ticker']):
        key = row['ticker']
        cell = row['cells']['account']
        stage = cell.get('stage')
        if stage != row['score']:
            raise ValueError('Stage mismatch ' + key)
        rows.append(dict(ticker=key, network=row['name'],
                         stage='' if stage is None else str(stage),
                         source_urls=' '.join(s['url'] for s in cell['sources']),
                         open_question=pending.pop(key, '')))
    if pending:
        raise ValueError('Orphan questions')
    return rows


def calculate(rows):
    seen = set()
    counts = Counter()
    for row in rows:
        key, stage = row['ticker'], row['stage']
        if not re.fullmatch('[A-Z0-9-]+', key) or key in seen:
            raise ValueError('Invalid or duplicate ticker ' + key)
        seen.add(key)
        if not row['network'].strip() or stage not in ('', '0', '1', '2', '3', '4'):
            raise ValueError('Invalid name or stage ' + key)
        if bool(row['open_question'].strip()) != (stage == ''):
            raise ValueError('Question mismatch ' + key)
        urls = row['source_urls'].split()
        if stage and not urls:
            raise ValueError('Missing source ' + key)
        for url in urls:
            parts = urlsplit(url)
            if parts.scheme != 'https' or not parts.hostname or parts.username:
                raise ValueError('Invalid URL ' + key)
        counts[stage] += 1
    known = len(seen) - counts['']
    if not known:
        raise ValueError('No classified networks')
    live = counts['3'] + counts['4']
    return len(seen), known, live, round(100 * live / known, 1)


def read_table(path=TABLE):
    with path.open(encoding='utf-8', newline='') as f:
        reader = csv.DictReader(f, strict=True)
        if reader.fieldnames != FIELDS:
            raise ValueError('Unexpected columns')
        rows = list(reader)
        if any(None in r or None in r.values() for r in rows):
            raise ValueError('Malformed row')
        return rows


if __name__ == '__main__':
    rows = read_table()
    result = calculate(rows)
    if result != (100, 53, 6, 11.3):
        raise SystemExit(f'Snapshot mismatch: {result}')
    if len(sys.argv) == 3:
        if extract(*sys.argv[1:]) != rows:
            raise SystemExit('Source files differ from snapshot')
    elif len(sys.argv) != 1:
        raise SystemExit('Usage: python3 tools/index_check.py [market.json checks52.txt]')
    total, known, live, percent = result
    print(f'{total} tracked | {total-known} unclassified | {live}/{known} = {percent}%')

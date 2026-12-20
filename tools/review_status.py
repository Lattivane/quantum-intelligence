"""Validate the public review log and select the next weekly batch offline."""
import json
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LAB = ROOT / 'review-lab'


def read(path):
    return json.loads(path.read_text(encoding='utf8'))


def validate(log, notes, doc):
    rows = {r['ticker']: r for r in doc['networks']}
    if log['schema'] != 1 or log['snapshot'] != doc['snapshot']['reviewed']:
        raise ValueError('Snapshot does not match the reviewed dataset')
    ids = [r['ticker'] for r in log['records']]
    if len(ids) != len(rows) or set(ids) != set(rows):
        raise ValueError('Duplicate or missing ID')
    sources = {}
    for item in log['records']:
        key = item['ticker']
        if set(item) != {'ticker','checked','status','url'}:
            raise ValueError('Unexpected fields')
        if item['url'] not in rows[key]['sources'] or not item['url'].startswith('https://'):
            raise ValueError('Source is not in the dated register')
        if item['status'] not in ('excerpt','unconfirmed'):
            raise ValueError('Invalid status')
        if date.fromisoformat(item['checked']) < date.fromisoformat(log['snapshot']):
            raise ValueError('Invalid check date')
        sources[key] = item['url']
    covered = set()
    for note in notes:
        key = note['ticker']
        if key in covered or sources.get(key) != note['url']:
            raise ValueError('Missing or inconsistent review reference')
        if note['kind'] not in ('direct','partial','scope','proposal','test'):
            raise ValueError('Unknown note type')
        if not all(note[k].strip() for k in ('en','ru','section')):
            raise ValueError('Incomplete bilingual review')
        date.fromisoformat(note['reviewed'])
        covered.add(key)
    if any((r['stage'] or 0)>=3 and k not in covered for k,r in rows.items()):
        raise ValueError('Missing mainnet note')


def batch(log):
    return sorted(log['records'],key=lambda x:(x['checked'], x['status']!='unconfirmed', x['ticker']))[:25]


def check():
    log=read(LAB/'status.json')
    validate(log,read(LAB/'notes.json'),read(ROOT/'data/networks.json'))
    return log


if __name__ == '__main__':
    print(json.dumps(batch(check()),ensure_ascii=False,indent=2))

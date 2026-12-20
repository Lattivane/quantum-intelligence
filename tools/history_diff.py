"""List stage changes between consecutive releases in archive order."""
import argparse
import csv
import json
from catalog import DATA, catalog
from index_check import read_table


def releases():
    meta = catalog()
    if meta != json.loads((DATA / 'catalog.json').read_text(encoding='utf8')):
        raise ValueError('Catalog differs from source tables')
    groups = {}
    with (DATA / 'history.csv').open(encoding='utf8', newline='') as stream:
        rows = csv.reader(stream, strict=True)
        if next(rows, []) != ['reviewed', 'version', 'ticker', 'stage']:
            raise ValueError('Invalid history header')
        for day, version, ticker, stage in rows:
            groups.setdefault((day, version), {})[ticker] = stage
    for (day, version), records in groups.items():
        yield day + '@' + version, records
    for item in meta['snapshots']:
        yield item['reviewed'], {r['ticker']: r['stage']
                                 for r in read_table(DATA / item['file'])}


def changes(before, after):
    for ticker in sorted(before.keys() | after.keys()):
        old, new = before.get(ticker), after.get(ticker)
        if old == new:
            continue
        if old is None:
            event = 'added'
        elif new is None:
            event = 'removed'
        elif old == '':
            event = 'classified'
        elif new == '':
            event = 'reopened'
        else:
            event = 'revised'
        yield dict(ticker=ticker, event=event, before=old, after=new)


def report():
    series = list(releases())
    return [{'from': a, 'to': b, 'changes': list(changes(old, new))}
            for (a, old), (b, new) in zip(series, series[1:])]


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--all', action='store_true', help='include earlier transitions')
    args = parser.parse_args()
    result = report()
    print(json.dumps(result if args.all else result[-1:], indent=2))

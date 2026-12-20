"""Generate the public catalog from archived stages and dated tables."""
import csv
import json
from collections import defaultdict
from datetime import date
from pathlib import Path
from index_check import calculate, read_table, ROOT

DATA = ROOT / 'data'


def archive():
    groups = defaultdict(dict)
    with (DATA / 'history.csv').open(encoding='utf8', newline='') as f:
        for day, version, ticker, stage in list(csv.reader(f))[1:]:
            group = groups[day, version]
            if not ticker or ticker in group or stage not in ('', '0', '1', '2', '3', '4'):
                raise ValueError((version, ticker, stage))
            group[ticker] = stage
    for (day, version), group in groups.items():
        yield dict(reviewed=day, version=version, total=len(group),
                   classified=sum(bool(v) for v in group.values()),
                   mainnet=sum(v in ('3', '4') for v in group.values()))


def catalog():
    tables = []
    for path in sorted(DATA.glob('????-??-??.csv')):
        day = date.fromisoformat(path.stem)
        total, known, live, percent = calculate(read_table(path))
        tables.append(dict(reviewed=day.isoformat(), file=path.name, total=total,
                           classified=known, mainnet=live, percent=percent))
    return dict(schema=1, archive=list(archive()), snapshots=tables)


if __name__ == '__main__':
    (DATA / 'catalog.json').write_text(json.dumps(catalog(), indent=2) + '\n', encoding='utf8')

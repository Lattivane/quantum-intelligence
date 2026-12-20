"""Build the SDK dataset and source register from the latest dated CSV."""
import csv
import io
import json
from catalog import DATA, catalog
from index_check import read_table


def exports():
    meta = catalog()['snapshots'][-1]
    records = []
    out = io.StringIO()
    writer = csv.writer(out, lineterminator='\n')
    writer.writerow(['reviewed', 'ticker', 'stage', 'url'])
    for row in read_table(DATA / meta['file']):
        sources = list(dict.fromkeys(row['source_urls'].split()))
        for url in sources:
            writer.writerow([meta['reviewed'], row['ticker'], row['stage'], url])
        records.append(dict(ticker=row['ticker'], network=row['network'],
                            stage=int(row['stage']) if row['stage'] else None,
                            sources=sources, question=row['open_question'] or None))
    payload = dict(schema=1, snapshot=meta, networks=records)
    return {'sources.csv': out.getvalue(),
            'networks.json': json.dumps(payload, ensure_ascii=False, indent=2) + '\n'}


if __name__ == '__main__':
    for name, content in exports().items():
        (DATA / name).write_bytes(content.encode('utf8'))

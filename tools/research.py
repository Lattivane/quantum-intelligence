"""Build the static research API from validated repository exports."""
import json
from urllib.parse import urlsplit
from export import exports, DATA
from history_diff import report


def build():
    files = exports()
    for name, contents in files.items():
        if (DATA / name).read_bytes() != contents.encode():
            raise ValueError('Stale export: ' + name)
    doc = json.loads(files['networks.json'])
    rows = doc['networks']
    urls = [url for row in rows for url in row['sources']]
    queue = [row['ticker'] for row in rows if row['stage'] is None]
    checks = dict(records=len(rows), references=len(urls), unique_urls=len(set(urls)),
                  domains=len({urlsplit(u).hostname for u in urls}),
                  with_sources=sum(bool(row['sources']) for row in rows),
                  questions=len(queue))
    return dict(schema=1, snapshot=doc['snapshot'], quality=checks,
                open_tickers=queue, transitions=report())


def render():
    return json.dumps(build(), ensure_ascii=False, separators=(',', ':')) + '\n'


if __name__ == '__main__':
    (DATA / 'research.json').write_bytes(render().encode())

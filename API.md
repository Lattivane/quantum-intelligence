# LATTIVANE data API

Read public files with HTTP GET. No API key or package installation is needed. GitHub may cache responses. Replace `main` with a commit SHA to reproduce a particular revision.

## Read the newest dated CSV

```python
import csv, json
from urllib.request import urlopen

base = "https://raw.githubusercontent.com/Lattivane/quantum-intelligence/main/data/"
def get(name):
    with urlopen(base + name, timeout=15) as response:
        return response.read().decode("utf-8")

catalog = json.loads(get("catalog.json"))
if catalog["schema"] != 1:
    raise ValueError("Check API.md for schema changes")
latest = catalog["snapshots"][-1]
rows = list(csv.DictReader(get(latest["file"]).splitlines()))
print(latest["reviewed"], len(rows), latest["percent"])
print([row["ticker"] for row in rows if row["stage"] == ""])
```

[Catalog](data/catalog.json) lists dated snapshots oldest first. Each file path is relative to the data directory. Dates use YYYY-MM-DD. A failed request means data is unavailable. Keep the last successful date visible.

- **total** counts tracked networks. **classified** counts rows with a recorded stage, including zero.
- **mainnet** counts stages 3 and 4. **percent** divides that count by classified networks and rounds to one decimal place.
- [Field definitions and reproduction](data/README.md) · [Stage criteria](METHODOLOGY.md)

## Compare archived versions

[History](data/history.csv) preserves the ticker and stage from each of the 11 builds in the [site manifest](https://lattivane.com/index-history-v22.json). The catalog's archive array summarizes these builds in manifest order. All carry December 17, 2026 as their review date. The sample grew from 30 to 100 networks that day. Coverage changes alone cannot establish adoption trends.

Join by version and ticker. A missing row means the network was outside that build. A blank stage means it was included but unclassified. Historical stages retain the original review decisions without independent revalidation. The first full evidence table here is dated December 18.

## Maintain the catalog

For a new review, preserve all previous files. Add a dated CSV using the same columns and cite primary sources for changes. Run these commands from the repository root and inspect the diff before submitting.

```sh
python3 tools/catalog.py
python3 tools/export.py
node sdk/test.mjs
python3 tools/index_check.py
python3 -m unittest discover -s tools
```

## Network records

[networks.json](data/networks.json) contains schema 1, snapshot metadata and a networks array. Each record has ticker, network, integer stage or null, an array of source URLs called sources and a question string or null. Use the reviewed date to identify freshness. [SDK examples](sdk/README.md) show how to read the file.

[sources.csv](data/sources.csv) indexes one row per distinct ticker and URL pair in the latest evidence table. A source may appear for several networks. Links include background reading and have not all been independently verified.

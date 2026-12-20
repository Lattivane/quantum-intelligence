# LATTIVANE research desk

[Dashboard](https://lattivane.com/research-desk.html) · [Русский](https://lattivane.com/research-desk.html?lang=ru) · [Open questions](https://lattivane.com/research-desk.html#open)

## Reproduce the dashboard

From a repository checkout run `python3 -m http.server 8000 --bind 127.0.0.1` and open [the local dashboard](http://127.0.0.1:8000/research/). The dashboard uses the local data directory. On the hosted site the feed points to the versioned API. Russian question text uses the site's bilingual question list only when the English question and ticker match. Otherwise the original English is shown.

## Research API v1

Static HTTP GET, no token. Check snapshot.reviewed before combining releases. The site and repository are published separately. Pin GitHub raw URLs to a commit for reproducible results.

| Endpoint | Data |
| --- | --- |
| [research.json](https://lattivane.com/api/research/v1/research.json) | Schema 1, snapshot metadata, quality counts, open_tickers and ordered transitions |
| [networks.json](https://lattivane.com/api/research/v1/networks.json) | Network, ticker, numeric stage or null, source URLs and open question |
| [catalog.json](https://lattivane.com/api/research/v1/catalog.json) | Release order, coverage and mainnet counts |
| [sources.csv](https://lattivane.com/api/research/v1/sources.csv) | One row per ticker and distinct source URL |
| [history.csv](https://lattivane.com/api/research/v1/history.csv) | Archived stages before dated snapshots |

Each transition contains from, to and changes. A change includes ticker, event, before and after. Stage strings 0 through 4 follow [the methodology](METHODOLOGY.md). Empty means unclassified and null means absent from that release. Events are added, removed, classified, reopened or revised. Renames may appear as a removal and an addition.

Quality counts distinguish ticker–URL references, distinct literal URLs and hostnames. The browser checks metadata, identifiers, stages, question coverage, reference structure and release order before rendering. These tests cannot verify source content, uptime or security.

## Submit public evidence

Choose Open research, select a question and inspect the linked documents. Use the draft link or [open an evidence issue](https://github.com/Lattivane/quantum-intelligence/issues/new?template=evidence.md). Cite the date, exact section, available authorization path and uncertainty. Review before submitting. Follow [SECURITY.md](SECURITY.md) for private reports. Issues never change classifications automatically.

## Refresh after a reviewed data change

Keep archived CSVs intact. Validate the new dated table and run from the root with Python 3.9+ and Node.js installed.

```sh
python3 tools/catalog.py
python3 tools/export.py
python3 tools/research.py
python3 -m unittest discover -s tools
node sdk/test.mjs
```

Commit regenerated files with their inputs. For a hosted release copy the five listed data files to dist/api/research/v1/ and the dashboard to dist/research-desk.html with a meta element named feed whose content is /api/research/v1/. Compare the published snapshot date and counts after deployment.

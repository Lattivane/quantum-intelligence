# Global Launch & Ecosystem

[English](https://lattivane.com/ecosystem/en.html) · [Русский](https://lattivane.com/ecosystem/ru.html) · [Catalog JSON](https://lattivane.com/ecosystem/catalog.json) · [Distribution kit](distribution.md)

## Start with one record

Open [Provenance](https://lattivane.com/ecosystem/en.html?id=hash#terminal), expand its history and star it. Open the watchlist filter to export just starred records. Run GET in the playground to view the published passport. Only the original index has a second endpoint under /growth/v1/. The playground makes read-only requests to the site. It does not execute pasted code.

The 250 directory entries represent 100 indexed networks and 150 registry candidates. Use the unique passport ID, not a token symbol. Of the 100, 47 remain unclassified. Registry candidates cannot receive a rank. Competition rank is one plus the count of records at a higher stage. Equal stages tie and the next position skips tied entries. The ranking describes documented account signing. It does not rank security, users or market value.

## Use an exported list

Both examples accept an exported JSON file or a dash for the full public catalog. Choose IDs that are present in the export.

```sh
python3 ecosystem/examples.py - LV-BTC LV-ETH
node ecosystem/examples.mjs - LV-BTC LV-ETH
python3 ecosystem/examples.py lattivane.json LV-HASH
node ecosystem/examples.mjs lattivane.json LV-HASH
```

Use Python 3.9+ or Node 18+. The examples fetch one public file without sending the selected IDs to an API. API responses and local exports may reflect different check dates. Each source check describes retrieval only.

## Watchlist and privacy

The watchlist uses browser storage on the current origin, shared between the English and Russian pages. Terminal Pro stars are imported only when requested. Removing an entry removes its saved baseline. The list is not synced to other devices. The local selection is not sent to GitHub. A shared page link discloses the selected ID. The source log request reaches GitHub without credentials or a referrer. Clearing site data clears this list.

Reopen the page to load a new site edition. Refresh sources to fetch the public GitHub source log. Only compatible checks are merged. Acknowledgement saves the displayed state. A failed retrieval never causes a downgrade from a newer source check. There is no background polling, push delivery or email. The launch RSS is edition-based. The separate weekly channel follows the existing publication schedule.

## Reproduction

Run from the repository root. The following creates a local directory with legacy dependencies and no PDF regeneration.

```sh
PYTHONPATH=tools python3 -c "from pathlib import Path; from adoption import create; from authority import create as authority; from growth.build import build as growth; from ecosystem.build import build; p=Path('public'); create(p); authority(p,with_pdf=False); growth(p); build(p)"
python3 -m unittest discover -s tools
node sdk/test.mjs
python3 -m http.server 8000 --directory public
```

For full navigation, run the ecosystem builder last against the full site export. The generator checks the dated release counts and HASH transition. Revisit the report and associated assertions when publishing another snapshot.

## Research note and roadmap

The 17 December release 2.2.0 and the 18 December snapshot cover the same 100 records. HASH moved from unclassified to proposal. Mainnet-stage records held at six while the denominator rose from 52 to 53. The share fell from 11.5% to 11.3% without any downgrade. The share of all 100 remained 6%.

- Shipped December 18 — dated index and release archive.
- Shipped December 21 — directory, watchlist, comparison note, source-check integration, SDK examples and bilingual launch feeds.
- Next — find independent production references for partial evidence, investigate unresolved records and document verified external integrations with permission.
- Open tasks — [CSV reproduction](https://github.com/Lattivane/quantum-intelligence/issues/1), [mobile layout](https://github.com/Lattivane/quantum-intelligence/issues/2), [SDK parity](https://github.com/Lattivane/quantum-intelligence/issues/3).

[Release RSS](https://lattivane.com/ecosystem/en.xml) · [Weekly RSS](https://lattivane.com/weekly.xml) · [Еженедельный RSS](https://lattivane.com/ru-weekly.xml)

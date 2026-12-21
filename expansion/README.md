# Global Expansion & Recognition

[Atlas](https://lattivane.com/expansion/en.html) · [Атлас](https://lattivane.com/expansion/ru.html) · [RSS](https://lattivane.com/expansion/rss.xml) · [CSV](https://lattivane.com/expansion/records.csv) · [JSON](https://lattivane.com/expansion/records.json) · [Press kit](https://lattivane.com/expansion/press.zip)

## Edition 2026-12-21

This release preserves the 2026-12-18 sample of 100 networks. All 47 open records have a document-scope note. Some references are directory pages or limited excerpts. Ten supplementary links provide additional context. These notes describe what remains to be established. They do not certify a rollout or absence of support.

The first matching history entry is the first appearance of the current stage in our archive. It is not a launch date. Blank CSV stages and JSON null mean unclassified. Stages 1–4 mean proposal, test, mainnet option and mainnet default. Scope is user transaction signing. See [methodology](https://lattivane.com/authority/en/center.html#trust). Older index and registry releases use different populations. The 150 registry candidates stay outside this denominator.

## Integration

Use the language selector or open /expansion/ru.html?net=BTC,ETH. The sphere groups documented stages without geography. Select up to five networks. Copy the dated HTML for the active network. The compact atlas and static widget support 15 languages. Long editorial notes are in English or English and Russian. See [updating cards](../observatory/README.md) for RU/EN live checks.

The institutional view provides starting filters for unresolved entries, mainnet options and tests. Export the visible selection via CSV. This is a review aid. Confirm account scope, dates and wallet support separately before relying on the data.

Repository stars and forks come from the public GitHub API. A dash means unavailable. The page-load counter stays in local storage and can be reset. It does not measure global traffic. The browser requests public GitHub metadata without credentials or referrer. No tracking identifier is sent.

## Build and check

Run at repository root with Python 3.11+, ReportLab 4.4.10, DejaVu Sans regular and bold, and Node 20+. Set LV_FONTS to their directory if needed. Use a fresh output directory for a standalone release.

```sh
python3 observatory/build.py public
python3 expansion/build.py public
python3 expansion/verify.py public
node expansion/test.cjs public
python3 -m http.server 8000 --directory public
```

The full site also includes the existing home, Review Lab, authority and sitemap exports. Run this builder last. The standalone preview requires those exports for links outside the expansion directory.

For a new edition, review the scope notes against the dated input and update the counts, translations, reports and metadata together. Preserve previous RSS item identifiers and append the new publication. Run both checks, inspect both PDFs and publish the reviewed output. The RSS feed changes on publication. Report corrections through [Review Lab](https://lattivane.com/review-lab/index.html).

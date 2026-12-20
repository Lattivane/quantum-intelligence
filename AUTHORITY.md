# Global Authority & Growth

[Passport directory](https://lattivane.com/authority/en/index.html) · [Рейтинг](https://lattivane.com/authority/ru/index.html#rank) · [Trust Center](https://lattivane.com/authority/en/center.html#trust) · [Media kit](https://lattivane.com/authority/media.zip)

## Rebuild

Run from the root with Python 3.9+ and Node 20+. Unit tests can generate HTML and JSON without PDF dependencies. The release build uses ReportLab 4.4.10 to make vector QR codes and PDFs. Use a clean output directory for a new release.

```sh
python3 -m unittest discover -s tools
node sdk/test.mjs
python3 -m pip install reportlab==4.4.10
python3 tools/adoption.py bundle
python3 tools/authority.py bundle
python3 -m http.server 8000 --directory bundle --bind 127.0.0.1
```

Open /authority/en/index.html. Deploy the authority directory alongside the existing site. The news panel also reads the site's weekly XML feeds when available. It keeps dated editorial cards when a feed cannot load.

## Data contract

GET [catalog.json](https://lattivane.com/authority/catalog.json) or [a single record](https://lattivane.com/authority/files/btc.json). Use a server client, same origin or a local copy. CSV tickers and asset symbols can collide. Preserve stable LV identifiers. Existing index slugs, registry slugs and EIP-155 chain IDs occupy separate namespaces. QR codes link to current English records. PDFs capture the listed review date. Archive snapshots by commit for historical citations.

```js
import { passports } from './authority/sdk.mjs';
const api = passports(await fetch('/authority/catalog.json').then(r=>r.json()));
console.log(api.get('LV-BTC'),api.ranked(),api.find('ETH'));
```

Rank is one plus the number of records at higher documented stages. Ties share rank. Unclassified and directory entries have null rank. This is not a security score. Legacy passport rings summarize separate types of evidence coverage.

## Provenance and review

The December 2026 base selection remains unchanged. The original 50 candidates use Cosmos Chain Registry. For the 100 additional EVM records we matched numeric identifiers from public viem definitions with ethereum-lists/chains. See [the manifest](authority/evm.json) for definition blob SHAs, alternate names and links. Selection favors records with more references. Registry coverage is not representative and does not prove availability or deployment. Project names may differ across sources.

[The 21 December follow-up](authority/checks.json) records an excerpt retrieval attempt per unresolved base record and first registry candidate. Some base networks have only one URL, so this pass can repeat it. Keyword flags are triage only. The public corrections channel is the [evidence form](https://github.com/Lattivane/quantum-intelligence/issues/new?template=evidence.md). Never submit credentials or private security reports there.

## Releases and participation

- 2026-12-21. Passport HTML in EN, RU, TR, DE and ES. Added print-ready English PDFs, QR links, cards, SDK, coverage rankings, dated news, research center and outreach materials. No historical classification was edited.
- [Whitepaper 2.0](https://lattivane.com/authority/whitepaper.pdf) · [Partner briefing](https://lattivane.com/authority/partners.pdf) · [First 1,000 users pilot](authority/community.md)
- [Starter tasks](ADOPTION.md) · [Contribution guide](CONTRIBUTING.md) · [Roadmap](ROADMAP.md)

Next tasks: independently reproduce one stage, report an unexpected redirect with its date, review an ES or DE translation, or test a card under a restrictive frame policy. The generated snippet includes a direct link for hosts that reject frames. No adoption, traffic or search placement is assumed.

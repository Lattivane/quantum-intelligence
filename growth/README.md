# Global Growth & Developer Adoption

[Interactive developer hub](https://lattivane.com/growth/en.html) · [Примеры на русском](https://lattivane.com/growth/ru.html) · [SDK source ZIP](https://lattivane.com/growth/client.zip) · [XML feed](https://lattivane.com/growth/feed.xml)

[![BTC proposal, 18 December 2026](https://lattivane.com/growth/badges/BTC.svg)](https://lattivane.com/growth/en-BTC.html)

## First call

From a clone, run either example with outbound HTTPS available.

```sh
python3 -c "from growth.python.lattivane_client import compare; print([r['stage'] for r in compare(['BTC','TLOS'])])"
node --input-type=module -e "import {compare} from './growth/js/index.mjs'; console.log((await compare(['BTC','TLOS'])).map(r=>r.stage))"
```

The expected stages in this release are 1 and null (None in Python). Compare one to five distinct symbols in input order. Both clients reject malformed stages, duplicate inputs and mixed snapshots. [Python](python/README.md) · [JavaScript](js/README.md)

| Static GET | Contents |
| --- | --- |
| [v1/index.json](https://lattivane.com/growth/v1/index.json) | Dated sample and 100 records |
| [v1/BTC.json](https://lattivane.com/growth/v1/BTC.json) | Case-sensitive symbol, sources and optional editorial note |
| [badges/BTC.svg](https://lattivane.com/growth/badges/BTC.svg) | Compact dated README badge |
| [cards/BTC.svg](https://lattivane.com/growth/cards/BTC.svg) | Standalone share card |

Schema 1. Null means unclassified. Stages 1–4 represent proposal, test deployment, mainnet option and mainnet default. Stage 0 is reserved for an explicitly recorded absence of an initiative. Distinguish snapshot from editorial.reviewed. The scope is user transaction authorization. This dataset does not certify security or imply actual usage. API clients use Node or Python. Cross-origin browser access is not assumed.

## Reproduce and package

```sh
python3 growth/build.py public
python3 -m unittest discover -s tools
node sdk/test.mjs
npm pack ./growth/js --ignore-scripts --offline
python3 -m pip wheel --no-deps --no-index --no-build-isolation ./growth/python
```

Python packaging requires setuptools and wheel locally. The data build requires only Python 3.9+ and tracked source files. The full site's legacy navigation requires the existing site export. Build the expansion pages first. The registry names are candidates only. Confirm rights, naming and ownership before publishing to any registry.

## Join the project

- [Reproduce the index](https://github.com/Lattivane/quantum-intelligence/issues/1)
- [Check a localized widget](https://github.com/Lattivane/quantum-intelligence/issues/2)
- [Compare both SDKs](https://github.com/Lattivane/quantum-intelligence/issues/3)

[Public channel drafts](launch.md) · [Twelve-week measurement plan](plan.md). The GitHub panel compares public stars and forks against an optional local browser snapshot. Requests for repository metadata reach GitHub without credentials or referrer. There is no global visitor counter. RSS entries reflect publication events. The current feed is not an automated research service.

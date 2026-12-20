# Global Intelligence & Adoption

[Terminal](https://lattivane.com/plus/index.html) · [API explorer](https://lattivane.com/plus/index.html#api) · [Widgets](https://lattivane.com/plus/index.html#widgets) · [Academy](https://lattivane.com/plus/index.html#academy) · [Planner](https://lattivane.com/plus/index.html#enterprise)

## Coverage and provenance

The original 100 records keep their dated stages. The 150 directory candidates include 100 EVM records from [the cross-referenced registry](authority/evm.json) and 50 candidates from [Cosmos Chain Registry](https://github.com/cosmos/chain-registry). Their IDs, chain metadata blob SHA, first listed asset symbol and directory links are in plus/registry.json. The symbol is a display hint and may not be the native token. Use slug or chain ID for identity. Registry metadata, repositories and explorers do not establish deployment or continued operation. None of these candidates affect the market index. The sphere shows the original sample, with illustrative positions unrelated to geography or connections.

The December source log samples the first URL per open question. Keyword matches in excerpts are leads for human review. Access failures are inconclusive. The [interim digest](https://lattivane.com/plus/monthly.md) is tied to these dates. The browser flags a 30-day-old dataset. A monthly review in chat is separate from site publication. Confirm new evidence before changing a label.

## Local build and integration

Run from the root using Python 3.9+ and Node 20+. No package installation.

```sh
python3 tools/adoption.py bundle
python3 -m unittest discover -s tools
node sdk/test.mjs
python3 -m http.server 8000 --directory bundle --bind 127.0.0.1
```

Open /plus/index.html?lang=ru or /plus/index.html. GET /plus/feed.json returns schema 1 with snapshot, records, releases, transitions, review and registry_date. Use the same origin or download the files first. The SDK accepts parsed JSON.

```js
import {directory} from './plus/sdk.mjs';
const feed = await fetch('/plus/feed.json').then(r=>r.json());
console.table(directory(feed).compare(['btc','eth','registry-archway']));
```

Embed a widget if your site's permissions and the host allow frames. Replace profile with index, heat, history or updates. Always retain a direct link as fallback.

```html
<iframe title="LATTIVANE" loading="lazy" src="https://lattivane.com/plus/index.html?widget=profile&amp;id=btc" width="100%" height="420"></iframe>
<a href="https://lattivane.com/plus/index.html">LATTIVANE</a>
```

Settings, favorites and quiz progress use local storage if available. The planner uses in-memory examples only. Use generic labels and export before navigating away. Printing to PDF depends on the device. Readiness is a checklist and provides no audit or certification.

## Release notes and roadmap

December 2026 introduced Terminal Pro, directory candidates, TR profiles, widgets, the course and enterprise planning. The generator produces a release draft in plus/release.md alongside the review and sitemap. Existing CI runs the build tests. A passing build does not publish a release or submit sitemaps to search engines.

First contribution tasks using [the template](.github/ISSUE_TEMPLATE/starter.md)

- Recheck an unavailable source from plus/review.json and report its date and scope.
- Compare one Turkish timeline with the linked English stage history and suggest a wording improvement.
- Test keyboard navigation and a narrow viewport on the five widget variants.
- Verify a registry chain ID against project documentation before proposing inclusion.

Next priorities are manual evidence review, accessibility feedback and schema stability. Keep credentials, private information and security reports out of issues.

## Shared comparisons

[Open three records](https://lattivane.com/plus/index.html?lang=en&compare=btc,eth,eip155-2741#terminal). A comparison URL carries one to ten unique slugs and the interface language. It opens the current publication. It does not contain favorites or overwrite the personal comparison. Anyone with the URL can see the chosen identifiers.

Use directory(feed).byPassport('LV-EIP155-2741') for precise lookup. Symbols can repeat. The feed includes passport_id on every record. Only the indexed sample contributes to the sphere and percentage. Rebuild the passport site after the terminal with python3 tools/authority.py bundle.

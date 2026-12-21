# Network atlas

[English](https://lattivane.com/observatory/en.html) · [Русский](https://lattivane.com/observatory/ru.html)

Run from the repository root with Python 3 and Node 18 or later.

```sh
python3 observatory/build.py public
node --check observatory/app.js
node observatory/test.mjs public
python3 -m http.server 8000 --directory public
```

Open /observatory/en.html?net=BTC,ETH,SUI locally. For full navigation run the builder after the authority export. It also links existing matching passports, home pages and the sitemap. Original passports retain their PDF and JSON downloads.

## Integration

Download [v1.json](https://lattivane.com/observatory/v1.json) alongside sdk.mjs. Use a local copy for reproducibility.

```js
import {readFileSync} from 'node:fs'
import {compare} from './sdk.mjs'
const data = JSON.parse(readFileSync('v1.json'))
console.table(compare(data, ['BTC','ETH']))
```

Supply one to five distinct symbols. Unknown or repeated identifiers throw. Null means unclassified. Stages 0 through 4 correspond to no documented initiative, proposal, test, mainnet option and mainnet default. Scope is account authorization. Reading an excerpt does not establish deployment. The sphere groups stages without geographic or peer coordinates. Snapshot dates, retrieval dates and editorial reviews are separate. See [Review Lab](https://lattivane.com/review-lab/index.html#monitor) for newer retrieval checks. Regenerate on publication to refresh this static snapshot.

## Embedding

Open a passport in the atlas and copy its HTML. The dated aside works without JavaScript, cookies or frames. Keep both attribution and source. Replace the snippet when updating. No security certification is implied.

## Community review

Choose an open record in the atlas, follow the Review Lab link and prepare a public correction on GitHub. Include the ticker, deployment environment, document URL, section, publication date, and what the document establishes. Keep secrets and personal information out. A maintainer checks applicability and conflicting evidence before merging. Record material revisions in changes.json with both translations and preserve previous releases. Unresolved claims stay open.

### Updating embed

[Preview Bitcoin](https://lattivane.com/observatory/card.html?lang=en&net=BTC) · [Пример на русском](https://lattivane.com/observatory/card.html?lang=ru&net=BTC)

Select the updating card in the atlas for a network-specific snippet. For example

```html
<iframe title="LATTIVANE · BTC" src="https://lattivane.com/observatory/card.html?lang=en&amp;net=BTC" width="100%" height="350" loading="lazy" referrerpolicy="no-referrer" style="border:0;max-width:400px"></iframe>
<a href="https://lattivane.com/observatory/en.html?net=BTC">LATTIVANE · BTC ↗</a>
```

The atlas and iframe load a published snapshot first and request the public GitHub source log once per page load without credentials or referrer. The request makes the viewer's IP address visible to the hosting services. Only retrieval date, status and an already listed source URL can change. Validation covers the full set before any record changes. An unavailable or incompatible log leaves the site snapshot visible. The snapshot file, SDK and static HTML remain offline-friendly. Use the static snippet if third-party frames are restricted.

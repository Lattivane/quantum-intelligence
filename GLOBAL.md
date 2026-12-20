# Global Research Intelligence

[Directory](https://lattivane.com/gri/en/index.html) · [Каталог](https://lattivane.com/gri/ru/index.html) · [SDK and data](https://lattivane.com/gri/developer.zip)

## Public static API

Use GET under https://lattivane.com/api/gri/v1/ with no token.

- [index.json](https://lattivane.com/api/gri/v1/index.json) lists lowercase profile filenames and the snapshot.
- [btc.json](https://lattivane.com/api/gri/v1/btc.json) demonstrates the profile. A timeline item with tracked=false indicates absence. A tracked item with null stage means insufficient evidence. Numeric zero is a classification.
- [review-queue.json](https://lattivane.com/api/gri/v1/review-queue.json) lists unresolved questions. The 30-day reminder uses the dataset review date, not individual source age. No automatic reclassification.
- [context.json](https://lattivane.com/api/gri/v1/context.json) lists separate background reading. Standards and proposals alone do not prove deployment.

## Reproduce

From the repository root run Python 3.9+ with no external packages.

```sh
python3 tools/global_build.py build
python3 -m unittest discover -s tools
node sdk/test.mjs
python3 -m http.server 8000 --directory build --bind 127.0.0.1
```

Open /gri/en/index.html or /gri/ru/index.html. Each page offers a Markdown report. Click a release to read the transition. Older archive rows record stages only. Source links refer to the current snapshot. Dates are review dates, not activation dates.

## SDK

From the root of the extracted ZIP run these examples. Python reads local JSON. JavaScript accepts a parsed record with accompanying TypeScript declarations. Both examples assume trusted exports.

```python
from sdk.gri import profile, changes
print(changes(profile('BTC')))
```

```js
import {readFileSync} from 'node:fs';
import {profile, changes} from './sdk/global.mjs';
console.log(changes(profile(JSON.parse(readFileSync('api/gri/v1/btc.json','utf8')), 'BTC')));
```

## Maintenance

Follow RESEARCH.md for validated updates. Update global/questions.txt translations alongside changed questions. English fallback applies until the question matches. Run the generator in a clean output directory. Publish gri/ and api/gri/v1/ together, retaining the existing sitemap entry or robots.txt reference for /gri/sitemap.xml. GitHub tests rebuild in a temporary directory on pushes and pull requests. Publication remains separate.

The optional global/lab.js enhancement adds keyboard rotation to the site's existing canvas controls after visuals.js loads. Use [the public evidence form](https://github.com/Lattivane/quantum-intelligence/issues/new?template=evidence.md) for documented corrections. Keep private security concerns out of public issues.

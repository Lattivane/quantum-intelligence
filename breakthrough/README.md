# Global Breakthrough

[Deployment stages](RANKING.md) · [Пример отчёта](../commercial/README.md#ru) · [Quantum Passport](https://lattivane.com/authority/en/index.html)

## Free snapshot API

[JSON v1](https://raw.githubusercontent.com/Lattivane/quantum-intelligence/main/breakthrough/api/v1/index.json) contains the 100-network research selection. Read reviewed for the source date. Each record has an LV identifier, stage, rank and source URLs. Null means unclassified. A rank measures documented deployment stage only. The broader directory includes candidates beyond this selection. Cache locally and pin a Git commit for reproducibility. No uptime commitment.

```js
const r = await fetch('https://raw.githubusercontent.com/Lattivane/quantum-intelligence/main/breakthrough/api/v1/index.json')
if (!r.ok) throw Error(String(r.status))
const {records} = await r.json()
console.log(records.find(n => n.id === 'LV-BTC'))
```

## Embed a passport today

Serve [widget.mjs](widget.mjs) and [api/v1/index.json](api/v1/index.json) under the same directory on your HTTPS site. Keep the relative paths and use JavaScript MIME for the module. Replace the JSON when adopting a newer reviewed snapshot. The component uses the local copy. Visitors reach LATTIVANE only when opening the passport.

```html
<script type="module" src="/lv/widget.mjs"></script>
<quantum-passport symbol="BTC" lang="ru"></quantum-passport>
<quantum-passport symbol="ETH" lang="en"></quantum-passport>
```

## Pilot for exchange teams

Which published changes justify updating your asset documentation? Choose up to ten listed networks. LATTIVANE proposes a source register, a list of gaps and a brief for the listing team. For each network, distinguish a proposal from a test or production release. A pilot succeeds when a reviewer can reproduce each stage from the citations or flag a disputed classification. [Scope a team report](https://lattivane-reports.neatbadge515.chatgpt.site/#lang=en&plan=team&list=BTC,ETH,SOL). No payment on submission.

## Pilot for wallet developers

Try the local widget in a documentation sandbox for Bitcoin and Ethereum. Compare the dated passport with the features supported by your wallet. Document differences between network availability and wallet support. Check that an unknown ticker shows no claim and that the page needs no wallet connection. [Request a brief](https://lattivane-reports.neatbadge515.chatgpt.site/#lang=en&plan=brief&list=BTC,ETH). Never include keys or customer data.

## Build and integration

From the repository root with Node 20+ run `node --test breakthrough/*.test.mjs commercial/build.test.cjs integration/core.test.cjs` and `node breakthrough/build.cjs fresh-output`. Compare generated api/v1/index.json and RANKING.md with the checked-in copies. Publish the generated static files except RANKING.md under /breakthrough/ only after merging with the current site. Link en.html and ru.html from the corresponding main navigation. Include the generated sitemap in the existing sitemap index or robots.txt. Confirm framing headers on cards only before advertising hosted embeds. Preserve existing policies elsewhere. The generated paths are pending deployment.

## Optional page counts

No collector is active in this package. Only enable if a dedicated free D1 binding is available. Apply the exported schema once, then wrap successful document responses with `observe(request,response,env.VIEWS,ctx)` from metrics.mjs. Static responses bypassing the worker are invisible. Count four route groups by UTC day. The module skips DNT, GPC, known crawlers and previews, and binds only date and group. Older rows are pruned on the next counted view after 30 calendar days. No cookies or user IDs. Hosting logs are separate. Repeat loads may count and some bots may pass. Never report these as unique people. Keep results private.

```sql
SELECT day,page,views FROM pageviews ORDER BY day DESC,page
```

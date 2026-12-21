---
title: Why two links can still leave a blockchain record unclassified
published: false
tags: javascript, opensource, data, webdev
canonical_url: https://lattivane.com/visibility/en.html
---

I work on LATTIVANE, an open research catalog. We wanted to know whether missing documentation labels were simply a matter of too few links. You can reproduce the first check in Node.js with built-in fetch.

```js
const url = 'https://lattivane.com/visibility/snapshot.json'
const response = await fetch(url)
if (!response.ok) throw Error(String(response.status))
const {records} = await response.json()
const open = records.filter(r => r.stage === null)
const several = open.filter(r => r.sources.length > 1)
const hosts = several.filter(r =>
  new Set(r.sources.map(s => new URL(s).hostname)).size > 1)
console.log({unclassified: open.length, multipleURLs: several.length,
  multipleHosts: hosts.length})
```

The December 18 sample has 47 open entries. Of these, 43 already have multiple URLs. Even distinct hosts can quote the same document. For a useful review, look for a named product, release version and deployment context. General documentation can describe an idea without recording its rollout.

Try the [watchlist](https://lattivane.com/adoption/en.html?utm_source=devto&utm_medium=community#list=BTC,ETH,SOL) and [report a reproducible difference](https://github.com/Lattivane/quantum-intelligence/issues/8). Please use public examples only.

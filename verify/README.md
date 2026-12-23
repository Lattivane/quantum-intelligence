# LATTIVANE · Quantum Verify

[Compare an assertion](https://lattivane.com/verify/) · [По-русски](https://lattivane.com/verify/ru.html) · [Community kit](distribution.md) · [Free enterprise pilot](https://lattivane.com/enterprise/pilot-en)

Quantum Verify compares a user-selected evidence threshold against the existing 100-network account-authorization snapshot. It does not crawl or interpret arbitrary user text, independently verify current documents, audit cryptography, or certify a network. The dated scientific assessment is unchanged.

| Claim code | Interpretation |
|---|---|
| proposal | At least proposal-level documented initiative |
| testing | At least test-level implementation |
| mainnet | At least one mainnet authorization option |
| default | Documented default in the relevant production environment |
| secure | Overall security; always outside the scope |

For the first four claims, a classified stage meeting or exceeding the threshold produces `documented`; a lower stage produces `not_established`. Null means `insufficient`, not absence of a technology. A documented higher stage need not imply that a separate lower-stage publication exists. The result does not establish a claim about particular products, wallets, keys, consensus or users. Read the original sources.

## Enterprise API (public static GET)

```
GET https://lattivane.com/verify/snapshot.json
```

Schema 1 matches the canonical repository `data/networks.json`. `snapshot.reviewed` is the scientific review date, not the retrieval timestamp. Each row has ticker, network, stage (null or 0–4), sources and question. Use ticker within this 100-record snapshot and treat source URLs as data. Do not treat a higher stage as a safety rating.

For a backend integration, download `core.js` and the snapshot from this directory. Node 18+, no packages required. Do not require cross-origin browser access; CORS availability is not guaranteed. Example:

```js
const verify = require('./core.js');
(async () => {
  const response = await fetch('https://lattivane.com/verify/snapshot.json');
  if (!response.ok) throw Error('Snapshot unavailable');
  const data = verify.validate(await response.json());
  const result = verify.card(data, 'BTC', 'mainnet');
  console.log(JSON.stringify(result, null, 2));
})().catch(e => { console.error(e.message); process.exitCode = 1; });
```

Offline: `node --test core.test.cjs`. To verify provenance, compare `snapshot.json` with the root `data/networks.json` (when using the GitHub source tree). During a future snapshot release, update the site data from the canonical reviewed file, re-run tests and retain the previous scientific date for old exports.

The API has no keys, writes, authentication or uptime SLA. It has no payment endpoints. No transactions, signing, wallet connections or customer data are needed. A saved JSON evidence card is a portable dated record, not an authenticated signature or proof.

## Evidence card and Quantum Alert

The UI copies a link with ticker, claim and reviewed date, a standalone HTML anchor for external sites (no script or iframe), or downloads the card as JSON. Links display a warning if the dated snapshot is no longer available; the export retains the original values. The link discloses only ticker, claim and date.

The watchlist stores baseline stage, source list and date on the current browser origin. It compares these fields on reopening and explicit refresh, without polling in the background. Differences in date alone are not scientific changes. A failed or older fetch cannot overwrite a baseline. Clicking “accept new baseline” records the current values. There are no subscriptions, push alerts or email, no server-side account or list, and no guarantee of real-time data. Clear browser storage to reset.

## Pilot

Up to five companies are invited to an initial free evaluation. Apply through the established private pilot form. No company's participation, acceptance or completed pilot is assumed. Use public documents only; do not include credentials, customer data or internal architecture. No guaranteed response time.

[Methodology](https://github.com/Lattivane/quantum-intelligence/blob/main/METHODOLOGY.md) · [Corrections](https://github.com/Lattivane/quantum-intelligence/issues)


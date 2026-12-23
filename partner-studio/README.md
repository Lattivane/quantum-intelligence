# LATTIVANE Partner Studio

[English](https://lattivane.com/partner-studio/) · [Русский](https://lattivane.com/partner-studio/ru.html)

A pre-pilot evidence worksheet (not an external system scanner). Select 1–3 networks, one optional vendor disclosure and a business sector. The tool combines the dated account-authorization snapshot and a separate public corporate disclosure, but does not infer compatibility or transfer a vendor's claim to a network. The existing research stages are preserved. A user can mark the public artifacts their team reports possessing; this is never an independent confirmation.

The four evidence questions cover scope/inventory, versioned documents, isolated tests, and rollout/rollback criteria. Planning windows are illustrative and not promised dates. Standards references link to the NCCoE migration project and FIPS 203 (key establishment), 204 and 205 (signatures). They do not establish compliance, certification, applicability to a particular jurisdiction or a safe production implementation. Do not migrate customer systems based on this worksheet.

## Developer integration

The browser reads two same-origin static resources:
- https://lattivane.com/verify/snapshot.json (network account authorization; snapshot date)
- https://lattivane.com/enterprise/evidence.json (company disclosures; individual public dates and scope)

Download the data and use `core.js` with Node 18+; no third-party packages, paid service, credentials or wallet connection.

```js
const studio = require('./core.js');
const net = require('./snapshot.json');
const vendors = require('./evidence.json');
const brief = studio.build(net, vendors, {
  lang: 'en', sector: 'wallet',
  tickers: ['BTC', 'SOL'], vendor: null, artifacts: []
});
console.log(studio.markdown(brief));
```

`sector`: bank, exchange, wallet, infra. `artifacts`: inventory, version, test, rollback. A checked artifact is only a self-reported fact. No arithmetic readiness score. The result includes scope, source links, actual snapshot dates, limitations, and review actions. Do not send internal evidence to the public project. `node --test core.test.cjs` runs offline fixture tests.

The application does not collect selections, send email, test external systems, or require any personal details. Only explicit navigation opens the separately hosted private application form. JSON and Markdown downloads remain on the user's device. Printing is supported by the browser. A pilot application is not acceptance or a sale.

## Public collaboration

The industry [joint statement of 14 December 2026](https://trustwallet.com/blog/company/joint-post-quantum-readiness-statement) highlights readiness, interoperability, safe user migration and knowledge sharing. This is context, not an endorsement of LATTIVANE or evidence of a partner relationship. We invite source corrections and public integration examples on the project GitHub. Use the existing [pilot form](https://lattivane.com/enterprise/pilot-en) for private contact.

[Commercial research options](https://lattivane-reports.neatbadge515.chatgpt.site/#lang=en) are indicative research requests, not checkout. No subscriptions or payments are enabled by Partner Studio.


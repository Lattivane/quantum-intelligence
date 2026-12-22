# Quantum Shield · public beta

[Check a message](https://lattivane.com/shield/?lang=en) · [На русском](https://lattivane.com/shield/?lang=ru) · [Practice](https://lattivane.com/shield/?lang=en#drill) · [Advisory map](https://lattivane.com/shield/?lang=en#atlas) · [Team exercise](https://lattivane.com/shield/?lang=en#teams)

## Local checks

This folder contains the text rules and tests. Run `node shield/check.test.cjs` from the repository root with Node 18 or newer. No packages or network access required.

```js
const check = require('./shield/check.js')
console.log(check('Never share your recovery phrase'))
// { level: 'review', flags: [ 'mention' ] }
```

The check returns rule IDs and a level (empty, unknown, review or high). It does not open links, verify senders, read QR codes or certify safety. It can miss unusual wording and flag warnings. Do not supply keys, passwords, recovery words or codes. Keep personal details out of screenshots and public issues.

The web app loads English and Russian OCR assets from its own origin on demand. Check the recognized text before running the rules. Device capabilities and image quality affect accuracy.

## Public feed

```sh
curl -fsS https://lattivane.com/shield/alerts.json
```

A static GET resource for backend integrations. No authentication or upload endpoint. Check schema = 1 and asOf before reuse. events[] entries contain id, kind (scam, update, device), date (published or updated, possibly null), source, url, en, ru, coords and city. City labels are [English, Russian] and coordinates are [latitude, longitude] or both fields are null. Render text as text. Use publisher links for current guidance.

A marker means that a city appears in a device advisory. It does not establish a quantum incident, a count of victims or a live threat. Berlin and Dubai share a source. Do not infer geographical risk from these entries.

## Moderated pilot

Use two public, non-sensitive notices. Assign each participant one version on the same device, then ask them to answer the three questions. Check the counts before handing the device to the next participant. Export before leaving or changing languages. The CSV contains version, session count and error counts for source, recovery words and release status. No notice text or participant identifiers are exported. Sessions need not represent unique people. Small samples are not proof of effectiveness.

## Compare devices offline

Use the Teams tab or run `node shield/report.js phone.csv laptop.csv > summary.csv` with Node 18+. Use one final counts export per device for the same notices in the same order. Include only disjoint sessions. The files have no identifiers, so overlap and changes in wording cannot be detected.

For each question, the report divides total errors by total sessions for each version. A rate of 30% for A and 25% for B gives −5 percentage points (B minus A). Missing rates stay blank in CSV. Keep the original counts for future comparisons.

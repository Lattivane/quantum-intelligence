# Review Lab

[Try the Telos example](https://lattivane.com/review-lab/index.html?network=TLOS) · [Пройти пример на русском](https://lattivane.com/review-lab/index.html?lang=ru&network=TLOS)

## Your first review

Open a source and identify the network, account type and deployment environment. Choose an answer and compare the reasoning. Check whether a wallet announcement actually identifies a mainnet release. Follow the passport to see the historical classification.

Good first contributions include a dated mainnet activation reference for [Cellframe](https://lattivane.com/review-lab/index.html?network=CELL), a deployment identifier for [Nervos](https://lattivane.com/review-lab/index.html?network=CKB) or a stable documentation URL for [Secret](https://lattivane.com/review-lab/index.html?network=SCRT). The GitHub link prepares a draft. Submit only public material and never share credentials.

## Source checks

One URL is monitored for each of the 100 base records. The 150 directory candidates are excluded. The initial selection uses available references in the dated network register. An excerpt means relevant page text was retrievable for inspection. Unconfirmed retrieval can reflect tool limitations, redirects or an unavailable document. Neither status verifies the indexed stage. Editorial observations are independently dated in notes.json. The two dates should be read separately.

Run `python3 tools/review_status.py` from the root to validate the input and print the next 25 references. The scheduled reviewer reads only public pages, prioritizing the oldest check date, then unconfirmed records, then ticker. It changes only checked and status in status.json. A full cycle for 100 entries takes four successful weekly batches. The browser accepts the newer date for each record after validating the snapshot, source membership and complete ticker set. If GitHub is unreachable it uses the site copy. The 30-day reminder applies to each checked URL.

## Reproduce

Run the adoption and authority builds in AUTHORITY.md. Serve the resulting bundle. The site also links the guide from the existing home pages. Run the tests with Python unittest discovery and node sdk/test.mjs. A changed snapshot requires a new baseline and review of affected notes before publication.

## Share a case

Share the network link with someone who wants to verify the evidence. No signup is required to use the lesson. The link carries only language and network. The page uses no analytics cookies or automatic submissions. An actual contribution can be counted when a person submits a public review. Opening a page or generating a link does not establish a unique visitor.

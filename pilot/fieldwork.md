# LATTIVANE · First 10 independent reviewers

30 December 2026 · International developer and team pilot · No fee to participate

Pick one small, reproducible task. We are looking for **10 independent contributors**, not ten stars, clicks or maintainer tests. You do not need a wallet, paid API, account credentials or private data. Public feedback is optional and uses an existing issue; a GitHub account is only needed to post there. Start with the repository even if the website is temporarily unreachable.

## Start in five minutes

Open the [dated dataset](../data/2026-12-18.csv) or [JSON](../data/networks.json). Inspect the code before running it; from a local copy of this repository, with Python 3.9+ installed:

```sh
python3 tools/index_check.py
python3 -m unittest discover -s tools
```

The expected historical summary is `100 tracked | 47 unclassified | 6/53 = 11.3%`. It is a documentation count, not a security score. The checks do not validate the truth of cited sources. Browser-only participants can read the table or compare the [free example](https://lattivane.com/brief/en#list=BTC,ETH,SOL) without running code.

## Choose one task

| Task | What a useful result looks like | Where to report |
| --- | --- | --- |
| D01 · Reproduce | Run the offline index check; report actual runtime, snapshot and result. | [#1](https://github.com/Lattivane/quantum-intelligence/issues/1) |
| D02 · SDK | Compare BTC and TLOS in Python and JavaScript; preserve the unknown value instead of substituting zero. | [#3](https://github.com/Lattivane/quantum-intelligence/issues/3) |
| D03 · Registry | Check a pair of networks with the same ticker; show the two different identifiers and public source links. | [#4](https://github.com/Lattivane/quantum-intelligence/issues/4) |
| D04 · Mobile | Test a localized network widget at a narrow viewport; report device/width and one reproducible issue or success. | [#2](https://github.com/Lattivane/quantum-intelligence/issues/2) |
| D05 · Accessibility | Navigate the watchlist using only the keyboard; record focus order or a specific problem. | [#5](https://github.com/Lattivane/quantum-intelligence/issues/5) |
| D06 · Repeat use | Open the same shared watchlist on mobile and desktop; compare the displayed selections. | [#8](https://github.com/Lattivane/quantum-intelligence/issues/8) |
| D07 · Citation | Reproduce one dated bulletin reference check; name the public link and classification boundary. | [#18](https://github.com/Lattivane/quantum-intelligence/issues/18) |
| D08 · Language | Compare one English and Russian rollout label; propose a translation that preserves the same scope. | [#19](https://github.com/Lattivane/quantum-intelligence/issues/19) |
| D09 · Aptos | Investigate the APT candidate below: which dated primary evidence establishes availability, and at what scope? | [#6](https://github.com/Lattivane/quantum-intelligence/issues/6) |
| D10 · Starknet | Investigate the STRK candidate below: distinguish account-class availability, actual use, and default behavior. | [#6](https://github.com/Lattivane/quantum-intelligence/issues/6) |

Feedback format: task ID · public dataset revision/date · environment (if relevant) · expected/observed result · one public source or reproduction step · remaining uncertainty. Report failures as well as successes. Do not submit personal details, keys, wallet addresses, logs containing secrets, or confidential files. A task may have several reviewers; the target is distinct independent people. Maintainer and automated responses do not count. No claims of independent validation are made here.

## Six-network comparison with another public tracker

This is a separate cross-source demonstration, not a revision of the LATTIVANE snapshot, new chain evidence, or an endorsement. We matched six explicitly named network IDs and tickers; no automated ticker-only joins. Read the [LATTIVANE snapshot of 18 December](https://github.com/Lattivane/quantum-intelligence/blob/e855e20a48cb5ba9a55134740325dc689e257e79/data/networks.json) and [source rules](../METHODOLOGY.md) beside the [Post-Quantum Blockchains data](https://github.com/Balance0014/post-quantum-blockchains/blob/cbb0880b67d1f0e9b237d1e176cf977932489aca/data/chains.json) and [its stage rules](https://github.com/Balance0014/post-quantum-blockchains/blob/cbb0880b67d1f0e9b237d1e176cf977932489aca/docs/stages.md).

**Data: [Post-Quantum Blockchains](https://balance0014.github.io/post-quantum-blockchains/) · [github.com/Balance0014/post-quantum-blockchains](https://github.com/Balance0014/post-quantum-blockchains) · by [@balance0014 (x.com/balance0014)](https://x.com/balance0014).** External stage labels and dates in the table are adapted from its data under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); we selected six records, placed the values alongside our historical labels, and added our own broad comparison. The third-party data remains under its stated license; the LATTIVANE repository's other content terms are unchanged. Data read on 2026-12-30 (Dubai); the upstream per-entry review dates are shown separately.

| Network | LATTIVANE stage (2026-12-18) | Other tracker's stage | Other tracker's review date | Comparison |
| --- | --- | --- | --- | --- |
| Bitcoin (BTC) | 1 — Proposal | 2 — Proposal | 2026-12-27 | Broad label alignment |
| Ethereum (ETH) | 2 — Testing / experimental | 3 — Testnet | 2026-12-30 | Broad label alignment |
| Solana (SOL) | 2 — Testing / experimental | 3 — Testnet | 2026-12-29 | Broad label alignment |
| Algorand (ALGO) | 3 — Mainnet option | 4 — Mainnet opt-in | 2026-12-27 | Broad label alignment |
| Aptos (APT) | 2 — Testing / experimental | 4 — Mainnet opt-in | 2026-12-29 | Review candidate |
| Starknet (STRK) | 2 — Testing / experimental | 4 — Mainnet opt-in | 2026-12-25 | Review candidate |

The scales are not identical: LATTIVANE uses 0–4 plus unclassified, while the other tracker uses 0–5 and distinguishes early research from a merged proposal. Its public-testnet and protocol-level criteria also differ. Our coarse alignment groups early research/roadmaps with proposals; analogous testing or production labels are compared by meaning, not number. Broad label alignment (4/6 here) is not agreement about source requirements or technical correctness. Two differences are a review queue, not findings of error.

- **APT:** the later tracker records mainnet feature activation after our snapshot. Review [AIP-137](https://github.com/aptos-foundation/AIPs/blob/main/aips/aip-137-post-quantum-aptos-accounts-via-slh-dsa-sha2-128s.md), [proposal 208](https://governance.aptosfoundation.org/proposal/208), and the [versioned feature resource](https://archive.mainnet.aptoslabs.com/v1/accounts/0x1/resource/0x1::features::Features?ledger_version=8596849777). Which version and type of account is supported?
- **STRK:** the later tracker counts certain account classes on mainnet. Review the [referenced class record](https://voyager.online/class/0x37c7626b50ba517835c9556b53bce57cb6633704bb702f8c2f13a44cf151d5) and [SDK guide](https://starknet-js.com/docs/guides/account/postQuantum/). What is the scope of the actual on-chain authorization, and what evidence remains missing?

These are upstream leads, not an independent validation of the underlying sources or a new assessment. We did not run external code, contact chain nodes, change classifications, or create a new readiness score. Future revisions should cite their own date and keep this comparison reproducible.

## Primary-source follow-up · 31 December 2026

Maintainer desk review of the two candidates D09–D10. The 18 December snapshot and the 30 December cross-source table remain unchanged.

| Candidate | Primary documentation observed | Evidence still needed |
| --- | --- | --- |
| Aptos (APT) | [AIP-137](https://github.com/aptos-foundation/AIPs/blob/main/aips/aip-137-post-quantum-aptos-accounts-via-slh-dsa-sha2-128s.md) is marked Accepted (file blob `763981fb699893224caeacbaccad975bdf7a84c4`). [Aptos governance proposal 208](https://governance.aptosfoundation.org/proposal/208) records execution on 21 December 2026 and identifies flag 107 for SLH-DSA-SHA2-128s account authorization. This provides dated official documentation of a later activation initiative. | The [version-specific feature resource](https://archive.mainnet.aptoslabs.com/v1/accounts/0x1/resource/0x1::features::Features?ledger_version=8596849777) was not retrievable in this review. Confirm the chain state, scope and an applicable authorization record before making a new deployment assessment. Wallet support and default adoption remain unverified. |
| Starknet (STRK) | [Starknet.js 11.x account documentation](https://starknet-js.com/docs/guides/account/postQuantum/) describes optional contract-based account signing and identifies classes declared on mainnet and Sepolia. The guide also describes variants with different hashes, gives explicit limitations about audits and standards conformance, and retains the S2morrow class for legacy compatibility. | The [S2morrow class explorer record](https://voyager.online/class/0x37c7626b50ba517835c9556b53bce57cb6633704bb702f8c2f13a44cf151d5) was not retrievable in this review. Verify class declaration date, account deployment and a relevant authorization record. A declared class alone cannot establish network-wide default use or implementation assurance. |

The official governance record and SDK guide were readable on 31 December (Dubai). The two chain-state/explorer links above remain unconfirmed via this review's tools; this is not evidence that they are unavailable to other readers. For D09 or D10, submit a public, read-only reproduction in [pilot issue #6](https://github.com/Lattivane/quantum-intelligence/issues/6), separating the source date from the date checked. No credentials, funds, wallet connection, transaction submission or external code execution are needed. These observations are maintainer work; independent participation is still unconfirmed.

**По-русски:** Aptos документирует исполнение предложения 208 от 21 декабря. Starknet.js описывает опциональные типы аккаунтов с постквантовыми подписями и ограничения реализации. Два источника состояния сети не удалось получить через текущий инструмент. Для новой классификации требуется проверка области применения и дополнительных первичных данных. Исторические оценки и индекс не изменены.

## Free team desk pilot / Пробный разбор для команды

A team can use the existing public documents to perform a read-only exercise, without sharing its systems or data. The three scopes are suggested starting points, not signed customers:

- Wallet / custody: select two networks and compare which accounts can opt into a new authorization path.
- Exchange / infrastructure: select three networks and list evidence gaps, release versions and questions for maintainers.
- Research team: compare the two data methodologies, identify a difference, and trace it to a public primary source.

Start with the [offline Partner Studio guide](../partner-studio/README.md) and [free team example](../commercial/README.md#en). Record the selected scope, dated public sources, differences and unanswered questions. If your team later wants a tailored analysis of public evidence, use the [private request form](https://lattivane-reports.neatbadge515.chatgpt.site/#lang=en&plan=team). Requests create no purchase obligation, and no subscription or payment is enabled. A confirmed pilot is a third party explicitly reporting a start or reproducible result, not merely opening the form.

**Для разработчиков:** выберите одно из заданий D01–D10 и напишите результат в соответствующем GitHub Issue. Для D09 и D10 проверяются разные даты и границы методик, а не надёжность сети. **Для компаний:** [пример отчёта на русском](../commercial/README.md#ru) · [приватная заявка](https://lattivane-reports.neatbadge515.chatgpt.site/#lang=ru&plan=team). Не передавайте адреса кошельков, конфиденциальные документы и ключи.

This is research and documentation, not a security audit, implementation test, compliance certification, or vendor assurance. No partner relationship with the external tracker is implied.

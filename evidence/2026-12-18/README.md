# Public documentation of post-quantum migration across 100 blockchain networks

LATTIVANE Research · Data note 1.0 · 18 December 2026 snapshot · Published 21 December 2026

[Explore the data](https://lattivane.com/evidence/en) · [Русский каталог](https://lattivane.com/evidence/ru) · [Three worked examples](https://lattivane.com/bulletin/en)

## Question and method

How often does this editorial collection distinguish proposals from documented deployment? We took the 100 records in the [frozen source collection](https://lattivane.com/visibility/snapshot.json), retained one row per ticker and projected stage and source URLs into CSV. This is a convenience sample. No sampling weights or market value weighting were applied. Source strings are counted literally. Multiple links can describe the same event.

## Results

| Recorded stage | Rows |
|---|---:|
| Unclassified | 47 |
| Proposal | 41 |
| Testing | 6 |
| Optional on mainnet | 5 |
| Default on mainnet | 1 |

Of the 53 classified rows, 41 describe proposals. Six carry a mainnet label. Combining optional and default labels would obscure whether a user must take action. Across 274 references there are 261 distinct URL strings. Distinct URLs do not imply independent corroboration.

## Interpretation

An application may offer a feature before the wider network adopts it. The [Solana update](https://solana.com/news/post-quantum-update-december-14) illustrates why a single stage can omit account-level detail. Read scope notes alongside the data. A missing label means the collection lacks a classification. It says nothing about security. No implementation testing, independent peer review or statistical generalization is claimed.

## Reproduce and contribute

Download records.csv and verify.py into the same folder and run `python3 verify.py` without optimization. Requires only the standard library. The script checks structure and totals, not source truth or accessibility. Sources are space-separated HTTPS URLs. To suggest a correction, include ticker, official URL, publication date and affected account type in a GitHub issue. Keep this snapshot immutable and propose a dated successor.

Suggested citation: LATTIVANE Research (2026). Public documentation of post-quantum migration across 100 blockchain networks, v1.0. https://github.com/Lattivane/quantum-intelligence/tree/main/evidence/2026-12-18

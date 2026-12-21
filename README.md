# LATTIVANE

[Request a report privately](https://lattivane-reports.neatbadge515.chatgpt.site/#lang=en) · [Заявка на отчёт](https://lattivane-reports.neatbadge515.chatgpt.site/#lang=ru)

Individual research brief for up to three networks (USD 49) or a team report for up to ten (USD 299). Prices are indicative. Submitting a request involves no payment. Please keep email addresses out of public issues.

[Free sample report](https://lattivane.com/brief/en) · [Partner guide](pilot/README.md) · [Pricing survey](https://github.com/Lattivane/quantum-intelligence/issues/13)

[Try the watchlist](https://lattivane.com/adoption/en.html#list=BTC,ETH,SOL) · [Reproduce the 100-network study](visibility/README.md) · [First contribution](https://github.com/Lattivane/quantum-intelligence/issues/8)

[International pilot](https://lattivane.com/international/en.html) · [Пилотный отчёт](https://lattivane.com/international/ru.html) · [SDK downloads and research methods](international/README.md) · [Join the pilot](https://github.com/Lattivane/quantum-intelligence/issues/6)

[Global Trust Center](https://lattivane.com/outreach/en.html) · [Проверить данные](https://lattivane.com/outreach/ru.html) · [Offline starter kit](https://lattivane.com/outreach/starter.zip) · [Registry checks](outreach/README.md)


[Watchlist & Terminal](https://lattivane.com/ecosystem/en.html) · [Мой список](https://lattivane.com/ecosystem/ru.html) · [API Playground](https://lattivane.com/ecosystem/en.html#play) · [Roadmap and integrations](ecosystem/README.md)

[Try the API](https://lattivane.com/growth/en.html) · [Python & JavaScript](growth/README.md) · [Good first issues](https://github.com/Lattivane/quantum-intelligence/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22) · [Research briefs](https://lattivane.com/growth/feed.xml)

[![BTC documentation stage](https://lattivane.com/growth/badges/BTC.svg)](https://lattivane.com/growth/en-BTC.html)

[15 languages](https://lattivane.com/expansion/en.html) · [Атлас и отчёты](https://lattivane.com/expansion/ru.html) · [Release guide](expansion/README.md) · [RSS](https://lattivane.com/expansion/rss.xml) · [Press kit](https://lattivane.com/expansion/press.zip)

[Network atlas](https://lattivane.com/observatory/en.html) · [Атлас сетей](https://lattivane.com/observatory/ru.html) · [SDK, widgets and community review](observatory/README.md)

[Quantum Passport](https://lattivane.com/authority/en/index.html) · [Паспорта сетей](https://lattivane.com/authority/ru/index.html) · [Trust Center](https://lattivane.com/authority/en/center.html#trust) · [Developer guide](AUTHORITY.md) · [Whitepaper 2.0](https://lattivane.com/authority/whitepaper.pdf)

## Check one source

[Try a guided review](https://lattivane.com/review-lab/index.html?network=TLOS) · [Разбор на русском](https://lattivane.com/review-lab/index.html?lang=ru&network=TLOS) · [First contribution and check schedule](review-lab/README.md)

### Quantum Intelligence Platform

Independent research platform tracking post-quantum readiness across blockchain ecosystems.

🌐 [Official Website](https://lattivane.com)

[Whitepaper](WHITEPAPER.md) · [Python and JavaScript SDKs](sdk/README.md) · [Source register](data/sources.csv) · [Network data](data/networks.json)

[Research dashboard](https://lattivane.com/research-desk.html) · [Панель исследований](https://lattivane.com/research-desk.html?lang=ru) · [Research API and contribution guide](RESEARCH.md) · [Dashboard source](research/index.html)

## Global Intelligence & Adoption

[Terminal Pro](https://lattivane.com/plus/index.html) · [Русская версия](https://lattivane.com/plus/index.html?lang=ru) · [Academy](https://lattivane.com/plus/index.html#academy) · [Enterprise](https://lattivane.com/plus/index.html#enterprise) · [Widget builder](https://lattivane.com/plus/index.html#widgets)

[SDK and first contributions](ADOPTION.md) · [API explorer](https://lattivane.com/plus/index.html#api) · [Research log](plus/review.json) · [Candidate provenance](plus/registry.json)

## Global Research Intelligence

[Network directory](https://lattivane.com/gri/en/index.html) · [Каталог сетей](https://lattivane.com/gri/ru/index.html) · [Reports, API and SDK](GLOBAL.md) · [Rebuild the site data](tools/global_build.py)

## Reproduce the Quantum Market Index

On December 18, 2026, **6 of 53 classified networks (11.3%)** had a documented mainnet option or default for transaction authorization. Another 47 of the 100 tracked networks remained unclassified.

[Browse the CSV](data/2026-12-18.csv) · [Run the checks](data/README.md) · [Read the methodology](METHODOLOGY.md)

To help review an unclassified network, find its question in the CSV and [submit public evidence](https://github.com/Lattivane/quantum-intelligence/issues/new?template=evidence.md).

[Developer API](API.md) · [Historical versions](data/history.csv) · [Release notes](CHANGELOG.md)

## Trace changes by network

Run `python3 tools/history_diff.py` from the repository root for the latest comparison or add `--all` for every consecutive pair in [catalog order](data/catalog.json). The command checks the catalog against the source tables and prints JSON offline. Run `python3 -m unittest discover -s tools` to test it.

The [comparison tool](tools/history_diff.py) separates entries added to or removed from coverage from classifications, reopened questions and revised stages. A JSON null means absent, an empty string means unclassified and "0" is a recorded stage. Identifiers are matched by ticker. Check renames manually.

For example, from archive 2.2.0 to December 18, HASH (Provenance Blockchain) moved from unclassified to stage 1 (proposal or roadmap). The mainnet count stayed at six. Changes describe the records and do not establish deployment dates.

## Overview

LATTIVANE provides research, analytics and interactive tools for understanding the transition toward post-quantum cryptography.

## Platform Features

- Quantum Market Index
- 100 blockchain networks tracked
- Interactive Quantum Heatmap
- Network Comparison Tools
- Post-Quantum Research Lab
- Market Intelligence Terminal
- Weekly Intelligence Reports
- Developer Resources
- Interactive 3D Visualization

## Research Areas

- Post-Quantum Cryptography
- Blockchain Cryptographic Migration
- Digital Signature Standards
- Quantum Computing Developments
- NIST Post-Quantum Standards

## Transparency

Our index tracks documented transaction authorization options.

Classifications do not constitute security audits or guarantees of network or asset security.

## Contributing

Researchers and developers are welcome to submit evidence, corrections and research proposals through GitHub Issues.

[Contribution guide](CONTRIBUTING.md) · [Research roadmap](ROADMAP.md) · [Report a security concern privately](SECURITY.md)

## Official Links

- Website: https://lattivane.com
- Contact: contact@lattivane.com

---

©️ 2026 LATTIVANE. All rights reserved.

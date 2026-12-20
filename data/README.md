# December 18, 2026 snapshot

[Browse the 100 records](2026-12-18.csv) · [Read the methodology](../METHODOLOGY.md)

This extract preserves the account authorization labels in the LATTIVANE site build. It omits prices, rankings and unrelated security layers. Each ticker occurs once.

| CSV field | Interpretation |
| --- | --- |
| ticker | Identifier in this snapshot |
| network | Display name from the source |
| stage | Account authorization stage. A blank means unclassified. |
| source_urls | Space-separated references copied from the account record. An unclassified row can have background references. |
| open_question | English review question for each unclassified entry |

## Reproduce the result

Run from the repository root with Python 3.9 or later. No dependencies, network access or API keys are required for these checks.

```sh
python3 tools/index_check.py
python3 -m unittest discover -s tools
```

Expected output from the first command:

```text
100 tracked | 47 unclassified | 6/53 = 11.3%
```

The check validates identifiers, stages, question coverage, reference format and the aggregate result. It cannot establish that a link still works or supports a classification.

## Trace the data

The original site files are [market.json](https://lattivane.com/api/v4.0/market.json) and [checks52.txt](https://lattivane.com/checks52.txt). The export uses rows[].cells.account.stage and the associated source URLs, joined to questions by ticker. The site may change over time.

With local copies of both original files, compare every field:

```sh
python3 tools/index_check.py market.json checks52.txt
```

If the comparison fails, check the review date and source changes before revising a historical snapshot. Propose corrections through [the contribution guide](../CONTRIBUTING.md).

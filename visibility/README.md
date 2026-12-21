# Field notes · 2026-12-21

[Read the study](https://lattivane.com/visibility/en) · [Frozen source data](https://lattivane.com/visibility/snapshot.json) · [Russian edition](https://lattivane.com/visibility/ru.html)

The December 18 catalog contains 47 unclassified entries, 41 proposals, six test deployments, five mainnet options and one mainnet default. Of the 47 without a stage, 43 contain multiple URLs. Counting URLs does not measure source independence or confirm deployment.

Run `python3 visibility/build.py dist` with the version 70 site export. The checks intentionally fail on a changed data distribution. Preserve the frozen sample for future comparison. Submit [the sitemap index](https://lattivane.com/sitemap-index.xml) to verified webmaster properties only.

## Independent replication

Use a language other than JavaScript to count unique source hostnames per unclassified record. Compare that distribution with the URL count. Include the runtime version, the input snapshot date and one example showing why the counts differ. Submit a small reproducible test in a pull request. Never include wallet details.

## Measurement

At baseline on December 21, issues 6 and 8 each had zero comments. Record weekly stars, forks, unique external reviewers and teams that explicitly started a pilot separately. Count a returning participant only after a second contribution at least seven days later. Report unavailable traffic as unknown. Use the same calendar interval for search reports.

## International editions

[Language guide](https://lattivane.com/visibility/) · [English](https://lattivane.com/visibility/en) · [Русский](https://lattivane.com/visibility/ru)

Summaries — [العربية](https://lattivane.com/visibility/ar) · [Türkçe](https://lattivane.com/visibility/tr) · [Español](https://lattivane.com/visibility/es) · [Français](https://lattivane.com/visibility/fr) · [Deutsch](https://lattivane.com/visibility/de) · [Português](https://lattivane.com/visibility/pt)

To review a translation, open a pull request against visibility/reach.py with the language, existing phrase, proposed wording and a short explanation. Keep the distinction between testing and production.

After generating the original study, run these checks from the repository root.

    python3 visibility/reach.py dist
    python3 visibility/check_routes.py dist

After the release has propagated, run `python3 visibility/check_routes.py --live` to verify redirects, document language, canonical URLs and all alternate editions.

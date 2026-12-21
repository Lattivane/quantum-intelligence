# International launch

[English](https://lattivane.com/international/en.html) · [Русский](https://lattivane.com/international/ru.html) · [Pilot feedback](https://github.com/Lattivane/quantum-intelligence/issues/6)

Choose a role, add up to ten networks and download a local brief. Share only public, reproducible observations. Never include wallet details or credentials.

The 2026-12-21 snapshot in crosscheck.json stores identifier, upstream URL, GitHub blob SHA, comparison status and, on discrepancy, the observed symbol. For the 100 EVM records compare chainId and nativeCurrency.symbol. For 50 Cosmos entries compare the registry directory with chain_name and check asset symbols. Asset lists alone cannot confirm a chain ID. Both datasets are community registries. Agreement does not establish operational support or security. The passport button requests the current upstream JSON directly and leaves the snapshot intact.

The eight bilingual notes distinguish documented behavior from open questions. Local page counts are per browser only. Import daily Date,Clicks,Impressions CSV rows to calculate search totals locally. No analytics backend or automatic webmaster access is configured.

## Build

Start with an export of the existing site including the authority passports and observatory styles in public/. Use an empty packages directory and locally installed build tools.

    mkdir -p packages
    (cd growth/js && npm pack --offline --ignore-scripts --pack-destination ../../packages)
    python3 -m pip wheel --no-deps --no-index --no-build-isolation -w packages growth/python
    python3 international/build.py public packages
    python3 outreach/audit.py public
    python3 -m unittest discover -s tools -p test_international.py

The [download](https://lattivane.com/international/clients.zip) contains local installation archives. No public registry publication is implied.

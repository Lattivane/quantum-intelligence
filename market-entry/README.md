# Compare public migration plans

[Build a free brief](https://lattivane.com/brief/en#list=BTC,ETH,SOL) · [Research options](https://lattivane.com/reports/en) · [На русском](https://lattivane.com/reports/ru)

Try a three-network review. Open one cited source, compare the documented rollout with the label and [share a correction](https://github.com/Lattivane/quantum-intelligence/issues/6) with a public URL and date. Leave private information out of GitHub. Unclassified means evidence is insufficient. No security assurance is implied.

## Local SDK smoke test

Download [clients.zip](https://lattivane.com/international/clients.zip), unpack into an empty folder and verify SHA-256 before installing in a disposable project.

    6adcbcfa4cb4481b3b6c3a5cdf7d25551ad839c44e152d3d19ad59a45d7137fd  lattivane-research-client-0.1.0.tgz
    51c7866817f32766537328dca14d23ef821489e788a63619243b408ea4039aa3  lattivane_research_client-0.1.0-py3-none-any.whl

    npm install --offline --ignore-scripts --no-audit --no-fund ./lattivane-research-client-0.1.0.tgz
    node --input-type=module -e "import {compare} from 'lattivane-research-client'; console.log(typeof compare)"
    python -m pip install --no-index --no-deps ./lattivane_research_client-0.1.0-py3-none-any.whl
    python -c "from lattivane_client import compare; assert callable(compare)"

Expected Node output is function. Python exits successfully. These local packages require no public registry listing.

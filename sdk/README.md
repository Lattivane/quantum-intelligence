# LATTIVANE data SDKs

Run from the root of an extracted release source archive or clone. Both examples work offline with the bundled JSON. No package installation, API key or wallet is needed.

## Python 3.9+

```python
from sdk.lattivane import Index

index = Index()
print(index.snapshot["reviewed"], len(index.mainnet()), len(index.pending()))
print(index.find("hash")["sources"])
```

Pass a file path to Index to read another compatible export.

## JavaScript

Save as example.mjs at the repository root and run `node example.mjs`.

```js
import {readFileSync} from "node:fs";
import {createIndex} from "./sdk/lattivane.mjs";

const index = createIndex(JSON.parse(readFileSync("data/networks.json", "utf8")));
console.log(index.snapshot.reviewed, index.mainnet().length, index.pending().length);
console.log(index.find("hash").sources);
```

In a browser, pass parsed JSON to createIndex. The module has no Node dependencies.

## Interpretation

For December 18 both examples print 2026-12-18, 6 and 47 before listing sources. A missing ticker returns Python None or JavaScript null. A matching record with a null stage is present and awaits review. Zero is a classified stage. Treat returned records as read-only.

[Data API](../API.md) · [Research paper](../WHITEPAPER.md)

# LATTIVANE research client · Node 18+

Download index.mjs from https://lattivane.com/growth/index.mjs into your project. Save this as example.mjs and run node example.mjs.

```js
import {compare} from './index.mjs'
for (const {ticker,stage,snapshot,sources} of await compare(['BTC','ETH'])) {
  console.log(ticker,stage,snapshot,sources[0])
}
```

Use network('BTC') for a single record. Errors reject the promise. Null means unclassified. This is dated documentation, not a security rating. No API key. No registry publication is required.

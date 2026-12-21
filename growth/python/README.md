# LATTIVANE research client · Python 3.9+

Download https://lattivane.com/growth/lattivane_client.py next to your script.

```python
from lattivane_client import compare
for row in compare(['BTC','ETH']):
    print(row['ticker'],row['stage'],row['snapshot'],row['sources'][0])
```

Use network('BTC') for one record. Handle ValueError and OSError for invalid data or network failures. None means unclassified. The snapshot describes documentation only. No API key or third-party dependency.

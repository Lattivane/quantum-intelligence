"""Read a local LATTIVANE export using the Python standard library."""
import json
from pathlib import Path


class Index:
    def __init__(self, path=None):
        if path is None:
            path = Path(__file__).resolve().parents[1] / 'data/networks.json'
        doc = json.loads(Path(path).read_text(encoding='utf8'))
        self.snapshot = doc['snapshot']
        self.networks = {row['ticker']: row for row in doc['networks']}
        if (doc['schema'] != 1 or len(self.networks) != self.snapshot['total']
                or len(self.networks) != len(doc['networks'])):
            raise ValueError('Unexpected schema, row count or duplicate ticker')
        for row in self.networks.values():
            stage = row['stage']
            if stage is not None and (type(stage) is not int or stage not in range(5)):
                raise ValueError('Invalid stage')

    def find(self, ticker):
        return self.networks.get(ticker.strip().upper())

    def pending(self):
        return [r for r in self.networks.values() if r['stage'] is None]

    def mainnet(self):
        return [r for r in self.networks.values() if r['stage'] in (3, 4)]

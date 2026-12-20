import json
import unittest
from research import DATA, render


class Research(unittest.TestCase):
    def test_published_data(self):
        self.assertEqual((DATA / 'research.json').read_bytes(), render().encode())

    def test_queue_and_history(self):
        obj = json.loads(render())
        meta = obj['snapshot']
        self.assertEqual(len(set(obj['open_tickers'])), meta['total'] - meta['classified'])
        self.assertEqual(obj['transitions'][-1]['to'], meta['reviewed'])
        self.assertEqual(obj['quality']['records'], meta['total'])
        for a, b in zip(obj['transitions'], obj['transitions'][1:]):
            self.assertEqual(a['to'], b['from'])

import json
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / 'international'

class International(unittest.TestCase):
    def test_snapshot(self):
        rows = json.loads((ROOT / 'crosscheck.json').read_text())
        self.assertEqual(len(rows), 150)
        self.assertEqual(len({r[0] for r in rows}), 150)
        self.assertEqual(len({r[1] for r in rows}), 150)
        self.assertEqual(sum(r[3] == 'review' for r in rows), 4)
        for key, url, sha, state, *extra in rows:
            self.assertRegex(url, r'^https://github\.com/(cosmos/chain-registry|ethereum-lists/chains)/blob/master/.+\.json$')
            self.assertRegex(sha, r'^[0-9a-f]{40}$')
            self.assertIn(state, ('match', 'review'))
            self.assertEqual(len(extra), int(state == 'review'))

    def test_notes(self):
        rows = json.loads((ROOT / 'notes.json').read_text())
        self.assertEqual(len({r[0] for r in rows}), 8)
        for row in rows:
            self.assertTrue(row[2].startswith('https://'))
            self.assertTrue(all(row[3:5]))

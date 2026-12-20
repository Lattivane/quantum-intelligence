import json
import unittest
from catalog import DATA, catalog


class CatalogTests(unittest.TestCase):
    def test_published_catalog(self):
        self.assertEqual(json.loads((DATA / 'catalog.json').read_text()), catalog())

    def test_archived_counts(self):
        rows = catalog()['archive']
        self.assertEqual([r['classified'] for r in rows], [12,12,12,20,35,40,42,44,47,50,52])
        self.assertEqual([r['total'] for r in rows], [30,50] + [100]*9)
        self.assertEqual([r['mainnet'] for r in rows], [4]*3 + [6]*8)

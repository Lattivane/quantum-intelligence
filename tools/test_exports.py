import sys
import unittest
from export import exports, DATA

sys.path.insert(0, str(DATA.parent))
from sdk.lattivane import Index


class ExportTests(unittest.TestCase):
    def test_exact_exports(self):
        for name, content in exports().items():
            self.assertEqual((DATA / name).read_bytes(), content.encode('utf8'))

    def test_lookup(self):
        data = Index()
        self.assertIsNone(data.find('missing!'))
        first = next(iter(data.networks))
        self.assertEqual(data.find(' ' + first.lower())['ticker'], first)
        self.assertEqual(len(data.pending()), data.snapshot['total'] - data.snapshot['classified'])
        self.assertEqual(len(data.mainnet()), data.snapshot['mainnet'])
        data.find(first)['stage'] = 0
        self.assertNotIn(data.find(first), data.pending())

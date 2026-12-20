import unittest
from index_check import calculate, read_table


class IndexTests(unittest.TestCase):
    def setUp(self):
        self.rows = read_table()
        self.live = next(r for r in self.rows if r['stage'] == '3')

    def test_snapshot(self):
        self.assertEqual(calculate(self.rows), (100, 53, 6, 11.3))

    def test_boundary(self):
        self.live['stage'] = '2'
        self.assertEqual(calculate(self.rows), (100, 53, 5, 9.4))

    def test_zero_counts_unknown_does_not(self):
        self.assertEqual(calculate([dict(self.live, stage='0'), next(r for r in self.rows if not r['stage'])]),
                         (2, 1, 0, 0.0))

    def test_empty_denominator(self):
        with self.assertRaises(ValueError):
            calculate([r for r in self.rows if not r['stage']])

    def test_duplicate(self):
        with self.assertRaises(ValueError):
            calculate(self.rows + [self.live])

    def test_invalid_records(self):
        for change in (dict(stage='5'), dict(source_urls=''),
                       dict(source_urls='http://example.org'), dict(open_question='?')):
            with self.subTest(change=change), self.assertRaises(ValueError):
                calculate([dict(self.live, **change)])

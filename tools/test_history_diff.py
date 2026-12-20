import unittest
from history_diff import changes, report


class HistoryTests(unittest.TestCase):
    def test_events(self):
        old = dict(A='', B='0', C='3', D='', E='1')
        new = dict(A='0', B='', C='4', E='1', F='')
        rows = list(changes(old, new))
        self.assertEqual([r['event'] for r in rows],
                         ['classified', 'reopened', 'revised', 'removed', 'added'])
        self.assertIsNone(rows[-1]['before'])
        self.assertEqual(rows[-1]['after'], '')

    def test_equal_totals_can_hide_changes(self):
        self.assertEqual(len(list(changes(dict(A='1', B='3'), dict(A='3', B='1')))), 2)

    def test_first_dated_snapshot(self):
        entry = next(r for r in report() if r['to'] == '2026-12-18')
        self.assertEqual(entry['from'], '2026-12-17@2.2.0')
        self.assertEqual(entry['changes'], [
            dict(ticker='HASH', event='classified', before='', after='1')])

import unittest
from review_status import ROOT, LAB, read, batch, check, validate


class SourceLogTests(unittest.TestCase):
    def test_batch(self):
        log=check()
        seen=set()
        for day in ['9999-01-01','9999-01-08','9999-01-15','9999-01-22']:
            for row in batch(log):
                seen.add(row['ticker'])
                row['checked']=day
        self.assertEqual(len(seen),len(log['records']))

    def test_invalid_status(self):
        for field,value in [('status','approved'),('url','https://invalid.invalid/'),('checked','bad'),('stage',4)]:
            log=check()
            log['records'][0][field]=value
            with self.assertRaises(ValueError):
                validate(log,read(LAB/'notes.json'),read(ROOT/'data/networks.json'))

    def test_duplicate(self):
        log=check()
        log['records'][1]=log['records'][0]
        with self.assertRaises(ValueError):
            validate(log,read(LAB/'notes.json'),read(ROOT/'data/networks.json'))

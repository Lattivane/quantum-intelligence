import json,unittest,re
from pathlib import Path
from datetime import date
root=Path(__file__).resolve().parents[1]
def read(name):return json.loads((root/name).read_text())
class RegistryCheck(unittest.TestCase):
 def test_ledger(self):
    expected={r['chain']:r['sha'] for r in read('plus/registry.json')}
    expected.update({'eip155:'+str(r['id']):r['sha'] for r in read('authority/evm.json')})
    checks=read('outreach/checks.json')
    self.assertEqual(len(checks),150)
    self.assertEqual(set(expected),{r[0] for r in checks})
    for key,sha,day,status in checks:
        self.assertIn(status,['same','updated','unavailable','review'])
        self.assertEqual(date.fromisoformat(day).isoformat(),day)
        if status!='unavailable':self.assertRegex(sha,'^[a-f0-9]{40}$')
        if status=='same':self.assertEqual(sha,expected[key])
        if status=='updated':self.assertNotEqual(sha,expected[key])

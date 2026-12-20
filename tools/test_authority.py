import json
import tempfile
import unittest
from pathlib import Path
from xml.etree import ElementTree
from adoption import create as adoption
from authority import create,BASE,SRC,load


class AuthorityTests(unittest.TestCase):
    def test_build(self):
        with tempfile.TemporaryDirectory() as work:
            folder=Path(work)
            adoption(folder)
            create(folder,with_pdf=False)
            root=folder/'authority'
            rows=load(root/'catalog.json')['records']
            terminal=load(folder/'plus/feed.json')
            self.assertEqual({r['passport_id'] for r in terminal['records']},{r['id'] for r in rows})
            self.assertEqual(len(rows),terminal['snapshot']['total']+150)
            self.assertEqual(sum(r['rank'] is not None for r in rows),terminal['snapshot']['classified'])
            self.assertEqual(len({u for r in rows for u in r['sources']}),terminal['unique_urls'])
            ids={r['id'] for r in rows}
            self.assertEqual(len(ids),len(rows))
            self.assertEqual(len({x['id'] for x in load(SRC/'evm.json')}),100)
            self.assertEqual(len({x['slug'] for x in load(SRC/'checks.json')}),97)
            for x in load(SRC/'checks.json'):
                r=next(r for r in rows if r['slug']==x['slug'])
                self.assertIn(x['url'],r['sources'])
            for r in rows:
                if r['stage'] is None:
                    self.assertIsNone(r['rank'])
                else:
                    self.assertFalse(r['candidate'])
                    self.assertEqual(r['rank'],1+sum(x['stage'] is not None and x['stage']>r['stage'] for x in rows))
                self.assertEqual(load(root/'files'/(r['slug']+'.json')),r)
            for entry in ElementTree.parse(root/'sitemap.xml').getroot():
                loc=entry[0].text
                page=(root/loc.removeprefix(BASE)).read_text(encoding='utf8')
                self.assertIn('rel="canonical" href="'+loc+'"',page)
                self.assertNotIn('content="noindex"',page)

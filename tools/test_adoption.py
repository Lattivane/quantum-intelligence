import json
import re
import sys
import tempfile
import unittest
from pathlib import Path
from xml.etree import ElementTree
from adoption import create, LANG, HOST


class AdoptionTests(unittest.TestCase):
    def test_isolated_build(self):
        with tempfile.TemporaryDirectory() as work:
            folder=Path(work)
            create(folder)
            doc=json.loads((folder/'plus/feed.json').read_text(encoding='utf8'))
            rows=doc['records']
            self.assertEqual(len(rows),len({r['slug'] for r in rows}))
            base=[r for r in rows if not r.get('candidate')]
            self.assertEqual(len(base),doc['snapshot']['total'])
            self.assertEqual(sum(r['stage'] is not None for r in base),doc['snapshot']['classified'])
            self.assertTrue(all(r['stage'] is None for r in rows if r.get('candidate')))
            self.assertEqual(len(doc['review']['checks']),47)
            for path in ['plus/sitemap.xml','gri/sitemap.xml']:
                for url in ElementTree.parse(folder/path).getroot():
                    self.assertTrue((folder/url[0].text.removeprefix(HOST+'/')).is_file())
            for r in rows:
                for url in r['sources']:
                    self.assertTrue(url.startswith('https://'))
                for lang in LANG:
                    p=folder/'gri'/lang/(r['slug']+'.html')
                    html=p.read_text(encoding='utf8')
                    self.assertTrue(p.with_suffix('.md').is_file())
                    self.assertIn('rel="canonical"',html)
                    self.assertEqual(html.count('hreflang='),4)
                    json.loads(re.search('application/ld\\+json">(.*?)</script>',html)[1])

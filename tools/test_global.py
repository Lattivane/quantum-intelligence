import json
import sys
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree
from global_build import build, DATA
sys.path.insert(0,str(DATA.parent))
from sdk.gri import profile, changes


class GlobalResearch(unittest.TestCase):
    def test_build(self):
        with TemporaryDirectory() as folder:
            root = Path(folder)
            build(root)
            api = root/'api/gri/v1'
            doc = json.loads((api/'index.json').read_text())
            self.assertEqual(len(doc['profiles']),doc['snapshot']['total'])
            self.assertEqual(len(ElementTree.parse(root/'gri/sitemap.xml').getroot()),2*(1+len(doc['profiles'])))
            for name in doc['profiles']:
                slug = name[:-5]
                item = profile(slug,api)
                self.assertEqual(item['timeline'][-1]['stage'],item['stage'])
                for lang in ['en','ru']:
                    base = root/'gri'/lang
                    html = (base/(slug+'.html')).read_text(encoding='utf8')
                    self.assertIn('hreflang="x-default"',html)
                    self.assertIn(item['ticker'],(base/(slug+'.md')).read_text(encoding='utf8'))
            self.assertTrue(changes(profile('HASH',api)))
            with self.assertRaises(ValueError):
                profile('../x',api)

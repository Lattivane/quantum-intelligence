from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
import unittest,sys,json
from adoption import create as adoption
from authority import create as authority
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from ecosystem.build import build
from ecosystem.examples import select

class EcosystemTests(unittest.TestCase):
    def test_launch(self):
        with TemporaryDirectory() as directory:
            site=Path(directory)
            adoption(site)
            authority(site,with_pdf=False)
            build(site)
            out=site/'ecosystem'
            doc=json.loads((out/'catalog.json').read_text())
            rows=doc['records']
            self.assertEqual(len(rows),250)
            self.assertEqual(len({r['id'] for r in rows}),250)
            self.assertEqual(sum(r['rank'] is not None for r in rows),53)
            self.assertEqual(sum(r['candidate'] for r in rows),150)
            self.assertEqual(len(select(doc,['lv-btc','lv-eth'])),2)
            for r in rows:
                self.assertTrue((site/'authority/files'/(r['slug']+'.json')).exists())
                if r['candidate']:
                    self.assertNotIn('check',r)
                else:
                    self.assertIn(r['check']['url'],r['sources'])
            for lang in ['ru','en']:
                self.assertEqual(len(ET.parse(out/(lang+'.xml')).findall('.//item')),2)
                self.assertIn('id="passport"',(out/(lang+'.html')).read_text())

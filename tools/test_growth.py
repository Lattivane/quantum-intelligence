from pathlib import Path
import json,sys,tempfile,unittest,io
from xml.etree import ElementTree as ET
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT))
from growth.build import build
from growth.python.lattivane_client import network,compare

class GrowthTest(unittest.TestCase):
    def test_release(self):
        with tempfile.TemporaryDirectory() as tmp:
            build(Path(tmp))
            out=Path(tmp)/'growth'
            def local(url,timeout):
                return (out/'v1'/url.rsplit('/',1)[1]).open('rb')
            rows=json.loads((out/'v1/index.json').read_text())['records']
            self.assertEqual(len(rows),100)
            for r in rows:
                k=r['ticker']
                self.assertEqual(network(k,local),r)
                for folder in ['cards','badges']:
                    ET.parse(out/folder/(k+'.svg'))
            self.assertEqual(len(ET.parse(out/'sitemap.xml').getroot()),32)
            self.assertEqual(len(ET.parse(out/'feed.xml').findall('.//item')),15)
            self.assertEqual([r['stage'] for r in compare([' btc ','TLOS'],local)],[1,None])
            for bad in [['btc','BTC'],['../BTC'],[],['A']*6]:
                with self.assertRaises(ValueError):compare(bad,local)
            for stage in [False,6,'1']:
                with self.assertRaises(ValueError):
                    network('BTC',lambda *a,**kw:io.BytesIO(json.dumps(dict(rows[0],ticker='BTC',stage=stage)).encode()))

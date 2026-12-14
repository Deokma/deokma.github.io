import sys
import unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"scripts"))
from sync_stats import normalize

class StatsTests(unittest.TestCase):
    def fixture(self):
        return {"ports": {f"port-{i}.zip": i for i in range(100)}}
    def test_normalization(self):
        result=normalize(self.fixture())
        self.assertEqual(result["ports"]["pm-port-0.zip"],0)
        self.assertEqual(len(result["ports"]),100)
    def test_reject_invalid(self):
        for bad in (-1, True, "3"):
            data=self.fixture()
            data["ports"]["port-1.zip"]=bad
            with self.assertRaises(ValueError):
                normalize(data)
    def test_reject_truncated(self):
        with self.assertRaises(ValueError):
            normalize({"ports": {}})

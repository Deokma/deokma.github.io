import sys
import unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"scripts"))
from sync_image_refs import pm_refs,libretro_refs,box_index

class ImageRefsTests(unittest.TestCase):
    def test_pm_uses_declared_cover_then_screenshot(self):
        p={"id":"pm-example.zip","title":"Example","source":"https://portmaster.games/port/?name=example"}
        data={"ports":{"example.zip":{"attr":{"image":{"covers":["cover.png"],"screenshot":"screen.jpg"}},"source":{"repo":"main"}}}}
        r=pm_refs(data,[p])[p["id"]]
        self.assertTrue(r["asset"].endswith("/example/cover.png"))
        self.assertTrue(r["fallback"].endswith("/example/screen.jpg"))
        self.assertEqual(r["kind"],"cover")
        data["ports"]["example.zip"]["attr"]["image"]["covers"]=["../other.png"]
        self.assertEqual(pm_refs(data,[p])[p["id"]]["kind"],"screenshot")
        data["ports"]["example.zip"]["source"]["repo"]="unknown"
        self.assertEqual(pm_refs(data,[p]),{})
    def test_exact_title_and_region(self):
        data=[{"type":"blob","path":n} for n in ["Legend, The (Europe).png","Legend, The (USA).png","Legend II (USA).png","Legend (USA) (Demo).png"]]
        p={"id":"wd-q1-q2","title":"The Legend"}
        r=libretro_refs([p],"Example",data)[p["id"]]
        self.assertTrue(r["asset"].endswith("Legend%2C%20The%20%28USA%29.png"))
        self.assertEqual(libretro_refs([p,dict(p,id="wd-q3-q2")],"Example",data),{})
        self.assertNotIn("legend",box_index(data))

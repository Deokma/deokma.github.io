import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from providers.wikidata import normalize


def row(platform="Q186437", title="Fixture game"):
    return {"game": {"value": "http://www.wikidata.org/entity/Q123"},
            "platform": {"value": "http://www.wikidata.org/entity/" + platform},
            "title": {"value": title}}


class WikidataTests(unittest.TestCase):
    def test_distinct_platforms(self):
        records = normalize({"results": {"bindings": [row(), row(), row("Q203992")]}})
        self.assertEqual(len(records), 2)
        self.assertTrue(all(r["compatibility"] == "untested" for r in records))
        self.assertEqual(records[0]["runtimes"], ["Gambatte"])

    def test_invalid_entity(self):
        value = row()
        value["game"]["value"] = "https://example.org/Q123"
        with self.assertRaises(ValueError):
            normalize({"results": {"bindings": [value]}})

    def test_conflicting_title(self):
        with self.assertRaises(ValueError):
            normalize({"results": {"bindings": [row(), row(title="Another title")]}})

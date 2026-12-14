import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from providers.portmaster import normalize


def fixture():
    return {"ports": {"example.zip": {"attr": {"title": "Synthetic fixture", "rtr": True, "genres": ["puzzle"], "arch": ["aarch64"]}, "source": {"date_updated": "2026-01-02"}}}}


class ProviderTests(unittest.TestCase):
    def test_normalize(self):
        result = normalize(fixture())
        self.assertEqual(result[0]["id"], "pm-example.zip")
        self.assertEqual(result[0]["compatibility"], "untested")
        self.assertEqual(result[0]["updated"], "2026-01-02")
        self.assertTrue(result[0]["ready"])

    def test_empty_rejected(self):
        with self.assertRaises(ValueError):
            normalize({"ports": {}})

    def test_missing_title_rejected(self):
        data = fixture()
        del data["ports"]["example.zip"]["attr"]["title"]
        with self.assertRaises(ValueError):
            normalize(data)

    def test_path_traversal_rejected(self):
        with self.assertRaises(ValueError):
            normalize({"ports": {"../evil.zip": {"attr": {"title": "Synthetic"}}}})

    def test_duplicate_ids_rejected(self):
        data = fixture()
        data["ports"]["EXAMPLE.zip"] = data["ports"]["example.zip"]
        with self.assertRaises(ValueError):
            normalize(data)

    def test_deterministic(self):
        data = fixture()
        self.assertEqual(normalize(data), normalize(data))


if __name__ == "__main__":
    unittest.main()

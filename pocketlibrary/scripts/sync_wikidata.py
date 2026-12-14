"""Independent metadata sync; failure never overwrites a valid snapshot."""
import json
import os
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import Request, urlopen
from providers.wikidata import ENDPOINT, QUERY, PLATFORMS, normalize

ROOT = Path(__file__).resolve().parents[1]
TARGET = ROOT / "data" / "wikidata-snapshot.json"
MAX = 24 * 1024 * 1024


def main():
    try:
        request = Request(ENDPOINT + "?" + urlencode({"query": QUERY, "format": "json"}),
                          headers={"User-Agent": "PocketLibrary/0.2 (https://github.com/Deokma/deokma.github.io; public metadata catalog)", "Accept": "application/sparql-results+json"})
        with urlopen(request, timeout=75) as response:
            body = response.read(MAX + 1)
        if len(body) > MAX:
            raise ValueError("Response too large")
        records = normalize(json.loads(body))
        previous = json.loads(TARGET.read_text(encoding="utf-8")) if TARGET.exists() else None
        if len(records) < 100 or len({r["platform"] for r in records}) != len(PLATFORMS):
            raise ValueError("Incomplete result")
        if previous and len(records) < len(previous["ports"]) * .8:
            raise ValueError("Suspicious record count")
        now = datetime.now(timezone.utc).isoformat()
        data = {"schema": 1, "syncedAt": now, "sourceStatus": "operational", "ports": records}
        temp = TARGET.with_suffix(".tmp")
        temp.write_text(json.dumps(data, ensure_ascii=False, sort_keys=True, separators=(",", ":")) + "\n", encoding="utf-8")
        os.replace(temp, TARGET)
        print(f"Wikidata: {len(records)} platform records")
    except (OSError, ValueError, KeyError, TypeError) as error:
        print(f"Wikidata unavailable: {type(error).__name__}: {error}; preserving previous snapshot")
        if TARGET.exists():
            previous = json.loads(TARGET.read_text(encoding="utf-8"))
            previous["sourceStatus"] = "stale — synchronization failed"
            temp = TARGET.with_suffix(".tmp")
            temp.write_text(json.dumps(previous, ensure_ascii=False, sort_keys=True), encoding="utf-8")
            os.replace(temp, TARGET)


if __name__ == "__main__":
    main()

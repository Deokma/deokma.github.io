"""Fetch and atomically preserve the most recent valid normalized snapshot."""
import argparse
import json
import os
import time
from datetime import datetime, timezone
from pathlib import Path
from urllib.request import Request, urlopen
from providers.portmaster import FEED, normalize

ROOT = Path(__file__).resolve().parents[1]
SNAPSHOT = ROOT / "data" / "snapshot.json"
MAX_BYTES = 32 * 1024 * 1024


def read_snapshot():
    data = json.loads(SNAPSHOT.read_text(encoding="utf-8"))
    if data.get("schema") != 1 or not isinstance(data.get("ports"), list) or not data["ports"]:
        raise ValueError("Invalid snapshot")
    ids = [p["id"] for p in data["ports"]]
    if len(ids) != len(set(ids)):
        raise ValueError("Duplicate snapshot identifiers")
    return data


def fetch():
    request = Request(FEED, headers={"User-Agent": "PocketLibrary/0.1 (metadata index)"})
    for attempt in range(3):
        try:
            with urlopen(request, timeout=45) as response:
                body = response.read(MAX_BYTES + 1)
            if len(body) > MAX_BYTES:
                raise ValueError("Provider response exceeds size limit")
            return normalize(json.loads(body))
        except (OSError, ValueError) as error:
            if attempt == 2:
                raise
            print(f"Provider request failed ({type(error).__name__}); retrying")
            time.sleep(2 ** attempt)


def write_snapshot(data):
    temp = SNAPSHOT.with_suffix(".tmp")
    temp.write_text(json.dumps(data, ensure_ascii=False, sort_keys=True, separators=(",", ":")) + "\n", encoding="utf-8")
    os.replace(temp, SNAPSHOT)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--offline", action="store_true")
    args = parser.parse_args()
    if args.offline:
        data = read_snapshot() if SNAPSHOT.exists() else json.loads((ROOT / "data" / "seed.json").read_text(encoding="utf-8"))
        print(f"Offline: {len(data['ports'])} records")
        return
    try:
        previous = read_snapshot() if SNAPSHOT.exists() else None
        ports = fetch()
        if len(ports) < 100 or (previous and len(ports) < len(previous["ports"]) * 0.8):
            raise ValueError("Suspiciously incomplete provider response")
        if previous and previous["ports"] == ports:
            data = previous
        else:
            data = {"schema": 1, "syncedAt": datetime.now(timezone.utc).isoformat(), "sourceStatus": "operational", "ports": ports}
        # Refresh verification time even if records are identical.
        data["syncedAt"] = datetime.now(timezone.utc).isoformat()
        data["sourceStatus"] = "operational"
        write_snapshot(data)
        print(f"PortMaster: {len(ports)} records")
    except (OSError, ValueError, KeyError) as error:
        print(f"PortMaster sync failed: {type(error).__name__}: {error}")
        if not SNAPSHOT.exists():
            raise
        data = read_snapshot()
        data["sourceStatus"] = "stale — synchronization failed"
        write_snapshot(data)


if __name__ == "__main__":
    main()

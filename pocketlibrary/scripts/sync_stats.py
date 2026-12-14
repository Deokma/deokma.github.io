"""Fetch public aggregate PortMaster package download counters (not players)."""
import json
import os
import re
from datetime import datetime, timezone
from pathlib import Path
from urllib.request import Request, urlopen

TARGET = Path(__file__).resolve().parents[1] / "data" / "port-stats.json"
SOURCE = "https://raw.githubusercontent.com/PortsMaster/PortMaster-Info/main/port_stats.json"


def normalize(data):
    ports = data["ports"]
    if not isinstance(ports, dict) or len(ports) < 100:
        raise ValueError("Incomplete counters")
    if any(not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9._-]*\.zip", k, re.I) or type(v) is not int or v < 0 for k, v in ports.items()):
        raise ValueError("Invalid counter")
    return {"schema": 1, "syncedAt": datetime.now(timezone.utc).isoformat(),
            "source": SOURCE, "ports": {"pm-" + k.lower(): v for k, v in ports.items()}}


def main():
    try:
        request = Request(SOURCE, headers={"User-Agent": "PocketLibrary/0.4 (public aggregate counters)"})
        with urlopen(request, timeout=30) as response:
            body = response.read(4 * 1024 * 1024 + 1)
        if len(body) > 4 * 1024 * 1024:
            raise ValueError("Response too large")
        data = normalize(json.loads(body))
        if TARGET.exists():
            previous = json.loads(TARGET.read_text(encoding="utf-8"))
            if len(data["ports"]) < len(previous["ports"]) * .8:
                raise ValueError("Suspicious count decrease")
        temp = TARGET.with_suffix(".tmp")
        temp.write_text(json.dumps(data, separators=(",", ":")) + "\n", encoding="utf-8")
        os.replace(temp, TARGET)
        print(f"PortMaster download counters: {len(data['ports'])}")
    except (OSError, ValueError, TypeError, KeyError) as error:
        print(f"Download counters unavailable: {error}; retaining previous snapshot")


if __name__ == "__main__":
    main()

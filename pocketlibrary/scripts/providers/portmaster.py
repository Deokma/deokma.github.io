"""Normalize factual metadata only; upstream prose and artwork are not mirrored."""
import re
from datetime import date
from urllib.parse import quote

FEED = "https://github.com/PortsMaster/PortMaster-New/releases/latest/download/ports.json"
REPO = "https://github.com/PortsMaster/PortMaster-New/tree/main/ports/"


def strings(value):
    if isinstance(value, str):
        return [value] if value else []
    if isinstance(value, list):
        return sorted(set(x for x in value if isinstance(x, str) and x))
    return []


def valid_date(value):
    try:
        return date.fromisoformat(value).isoformat()
    except (TypeError, ValueError):
        return None


def normalize(payload):
    if not isinstance(payload, dict) or not isinstance(payload.get("ports"), dict):
        raise ValueError("Expected upstream ports object")
    result = {}
    for key, port in payload["ports"].items():
        if not isinstance(key, str) or not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9._-]*\.zip", key, re.I):
            raise ValueError("Unexpected port identifier")
        if not isinstance(port, dict) or not isinstance(port.get("attr"), dict):
            raise ValueError("Malformed port " + key)
        attr = port["attr"]
        title = attr.get("title")
        if not isinstance(title, str) or not title.strip():
            raise ValueError("Missing title: " + key)
        source = port.get("source")
        source = source if isinstance(source, dict) else {}
        identifier = "pm-" + key.lower()
        if identifier in result:
            raise ValueError("Duplicate upstream identifier: " + key)
        ready = attr.get("rtr")
        result[identifier] = {
            "id": identifier, "title": title.strip(), "provider": "PortMaster",
            "kind": "port", "genres": strings(attr.get("genres")),
            "ready": ready if type(ready) is bool else None,
            "architectures": strings(attr.get("arch")),
            "requirements": strings(attr.get("reqs")),
            "runtimes": strings(attr.get("runtime")),
            "updated": valid_date(source.get("date_updated") or port.get("date_updated")),
            "source": REPO + quote(key[:-4].lower(), safe=""),
            "compatibility": "untested",
        }
    if not result:
        raise ValueError("Empty port feed")
    return sorted(result.values(), key=lambda p: p["id"])

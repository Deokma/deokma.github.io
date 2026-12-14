"""Download reviewed Wikimedia originals only. No scraped commercial art."""
import hashlib
import json
import os
from pathlib import Path
from urllib.parse import quote, urlparse
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "public" / "artwork"
MAX_BYTES = 4 * 1024 * 1024


def main():
    OUTPUT.mkdir(parents=True, exist_ok=True)
    entries = json.loads((ROOT / "data" / "artwork.json").read_text(encoding="utf-8"))
    for entry in entries:
        name = entry["file"].replace(" ", "_")
        digest = hashlib.md5(name.encode("utf-8")).hexdigest()
        url = f"https://upload.wikimedia.org/wikipedia/commons/{digest[0]}/{digest[:2]}/{quote(name)}"
        if entry["extension"] != "png":
            raise ValueError("Only PNG assets currently supported")
        target = OUTPUT / (entry["id"] + ".png")
        if target.exists() and target.read_bytes().startswith(b"\x89PNG\r\n\x1a\n"):
            continue
        try:
            request = Request(url, headers={"User-Agent": "PocketLibrary/0.3 (https://github.com/Deokma/deokma.github.io; curated licensed artwork)"})
            with urlopen(request, timeout=25) as response:
                if urlparse(response.geturl()).hostname != "upload.wikimedia.org":
                    raise ValueError("Unexpected image host")
                data = response.read(MAX_BYTES + 1)
            if len(data) > MAX_BYTES or not data.startswith(b"\x89PNG\r\n\x1a\n"):
                raise ValueError("Invalid PNG")
            temp = target.with_suffix(".tmp")
            temp.write_bytes(data)
            os.replace(temp, target)
            print("Artwork:", entry["id"])
        except (OSError, ValueError) as error:
            print(f"Artwork unavailable for {entry['id']}: {error}")


if __name__ == "__main__":
    main()

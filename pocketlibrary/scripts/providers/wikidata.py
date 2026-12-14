"""CC0 platform metadata; not a ROM database or a compatibility test."""
import re

PLATFORMS = {
    "Q186437": ("Game Boy", "Gambatte"),
    "Q203992": ("Game Boy Color", "Gambatte"),
    "Q188642": ("Game Boy Advance", "mGBA"),
    "Q172742": ("NES", "FCEUmm"),
    "Q183259": ("SNES", "Snes9x"),
    "Q10676": ("Sega Genesis / Mega Drive", "Genesis Plus GX"),
    "Q10677": ("PlayStation", "PCSX ReARMed"),
    "Q170325": ("PlayStation Portable", "PPSSPP"),
    "Q184839": ("Nintendo 64", "Mupen64Plus-Next"),
    "Q184198": ("Dreamcast", "Flycast"),
    "Q170323": ("Nintendo DS", "melonDS"),
    "Q200912": ("Sega Saturn", "Yabause"),
    "Q751719": ("Game Gear", "Genesis Plus GX"),
    "Q206261": ("Atari 2600", "Stella"),
    "Q1977455": ("Neo Geo Pocket Color", "Beetle NeoPop"),
    "Q1057377": ("PC Engine / TurboGrafx-16", "Beetle PCE Fast"),
}
ENDPOINT = "https://query.wikidata.org/sparql"
QUERY = """SELECT DISTINCT ?game ?platform ?title WHERE {
  VALUES ?platform { """ + " ".join("wd:" + p for p in PLATFORMS) + """ }
  ?game wdt:P400 ?platform; wdt:P31 wd:Q7889; rdfs:label ?title.
  FILTER(LANG(?title) = "en")
} ORDER BY ?platform ?game"""


def qid(value):
    match = re.fullmatch(r"https?://www\.wikidata\.org/entity/(Q[1-9][0-9]*)", value)
    if not match:
        raise ValueError("Invalid entity URI")
    return match[1]


def normalize(payload):
    rows = payload["results"]["bindings"]
    if not isinstance(rows, list):
        raise ValueError("Invalid bindings")
    records = {}
    for row in rows:
        game = qid(row["game"]["value"])
        platform = qid(row["platform"]["value"])
        name, core = PLATFORMS[platform]
        title = row["title"]["value"].strip()
        if not title or len(title) > 500:
            raise ValueError("Invalid title")
        identifier = f"wd-{game.lower()}-{platform.lower()}"
        record = {
            "id": identifier, "title": title, "provider": "Wikidata",
            "kind": "emulation", "platform": name, "year": None,
            "development": "unknown", "genres": [], "ready": None,
            "architectures": [], "requirements": ["Legally obtained game image"],
            "runtimes": [core], "updated": None,
            "source": f"https://www.wikidata.org/wiki/{game}",
            "verifiedAt": None, "compatibility": "untested",
        }
        if identifier in records and records[identifier] != record:
            raise ValueError("Conflicting metadata")
        records[identifier] = record
    return sorted(records.values(), key=lambda x: x["id"])

"""Index external artwork references, never download or redistribute third-party covers.

PortMaster uses the image path from its own public metadata.
Libretro matches actual box-art filenames against exact normalized titles
on the same original platform. Uncertain titles are deliberately omitted.
"""
import json
import os
import re
import unicodedata
from collections import Counter
from pathlib import Path
from urllib.parse import quote
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
TARGET = ROOT / "data" / "image-refs.json"
PM_URL = "https://raw.githubusercontent.com/PortsMaster/PortMaster-Info/main/ports.json"
PM_REPOS = {"main": "PortsMaster/PortMaster-New", "multiverse": "PortsMaster-MV/PortMaster-MV-New"}
SYSTEMS = {
    "Game Boy": "Nintendo_-_Game_Boy", "Game Boy Color": "Nintendo_-_Game_Boy_Color",
    "Game Boy Advance": "Nintendo_-_Game_Boy_Advance", "NES": "Nintendo_-_Nintendo_Entertainment_System",
    "SNES": "Nintendo_-_Super_Nintendo_Entertainment_System",
    "Sega Genesis / Mega Drive": "Sega_-_Mega_Drive_-_Genesis",
    "PlayStation": "Sony_-_PlayStation", "PlayStation Portable": "Sony_-_PlayStation_Portable",
    "Nintendo 64": "Nintendo_-_Nintendo_64", "Dreamcast": "Sega_-_Dreamcast",
    "Nintendo DS": "Nintendo_-_Nintendo_DS", "Sega Saturn": "Sega_-_Saturn",
    "Game Gear": "Sega_-_Game_Gear", "Atari 2600": "Atari_-_2600",
    "Neo Geo Pocket Color": "SNK_-_Neo_Geo_Pocket_Color",
    "PC Engine / TurboGrafx-16": "NEC_-_PC_Engine_-_TurboGrafx_16",
    "GameCube": "Nintendo_-_GameCube", "PlayStation 2": "Sony_-_PlayStation_2",
    "Xbox": "Microsoft_-_Xbox", "Xbox 360": "Microsoft_-_Xbox_360",
}
REGION = re.compile(r"\s*\((?:USA|Europe|World|Japan|Australia|Asia|Korea|Brazil|Canada|France|Germany|Spain|Italy|UK|Sweden|Netherlands|Russia|China|Taiwan|Hong Kong)(?:,\s*[^()]*)?\)(?:\s*\([^()]*\))*$", re.I)

def read_json(url, limit=32*1024*1024):
    headers = {"User-Agent": "PocketLibrary/0.5 (public image references; github.com/Deokma/deokma.github.io)"}
    if url.startswith("https://api.github.com/"):
        headers["Accept"] = "application/vnd.github+json"
        token = os.environ.get("GITHUB_TOKEN")
        if token:
            headers["Authorization"] = "Bearer " + token
    with urlopen(Request(url, headers=headers), timeout=30) as response:
        data = response.read(limit+1)
    if len(data)>limit:
        raise ValueError("Response too large")
    return json.loads(data)

def key(title):
    title = unicodedata.normalize("NFKC", title).casefold()
    m = re.fullmatch(r"(.+),\s*(the|a|an)", title)
    if m:
        title = m[2]+" "+m[1]
    return "".join(c for c in title if c.isalnum())

def pm_refs(payload, records):
    result = {}
    for p in records:
        ident = p["id"]
        if not ident.startswith("pm-"):
            continue
        name = ident[3:]
        entry = payload["ports"].get(name)
        if not isinstance(entry, dict):
            continue
        img = entry.get("attr", {}).get("image") or {}
        if not isinstance(img, dict):
            continue
        repo = PM_REPOS.get((entry.get("source") or {}).get("repo"))
        if not repo:
            continue
        covers = img.get("covers") or []
        if not isinstance(covers,list):
            covers = []
        candidates = [(x,"cover") for x in covers]+[(img.get("screenshot"),"screenshot")]
        urls = []
        for filename,kind in candidates:
            if not isinstance(filename,str) or not re.fullmatch(r"[^/\\]+\.(png|jpe?g|webp)",filename,re.I):
                continue
            url = "https://raw.githubusercontent.com/"+repo+"/main/ports/"+quote(name[:-4],safe="")+"/"+quote(filename,safe="")
            urls.append((url,kind))
        if urls:
            asset,kind=urls[0]
            result[ident]={"id":ident,"title":p["title"],"asset":asset,"fallback":urls[1][0] if len(urls)>1 else None,"kind":kind,"source":p["source"] if p["source"].startswith("https://portmaster.games/") else "https://portmaster.games/port/?name="+quote(name[:-4],safe=""),"provider":"PortMaster","author":"Original game artwork / PortMaster contributor","license":None,"licenseUrl":None,"remote":True}
    return result

def box_index(entries):
    result={}
    for item in entries:
        name=item.get("path","")
        if item.get("type")!="blob" or "/" in name or not name.lower().endswith(".png"):
            continue
        title=name[:-4]
        match=REGION.search(title)
        if not match:
            continue
        base=title[:match.start()].strip()
        region=match.group(0)
        # Never use demos, prototypes, hacks, translations or beta artwork.
        if re.search(r"\b(demo|beta|proto|hack|unl|translation|sample|pirate)\b",region,re.I):
            continue
        rank=0 if "(USA)" in region else 1 if "(World)" in region else 2 if "(Europe)" in region else 3
        result.setdefault(key(base),[]).append((rank,name))
    return {k:sorted(v)[0][1] for k,v in result.items() if k}

def libretro_tree(repository):
    base="https://api.github.com/repos/libretro-thumbnails/"+repository+"/git/trees/"
    root=read_json(base+"master")
    directory=next((x["sha"] for x in root["tree"] if x["path"]=="Named_Boxarts" and x["type"]=="tree"),None)
    if not directory:
        raise ValueError("Missing Named_Boxarts")
    data=read_json(base+directory)
    if data.get("truncated"):
        raise ValueError("Truncated image listing")
    return data["tree"]

def libretro_refs(records, repository, entries):
    index=box_index(entries)
    counts=Counter(key(p["title"]) for p in records)
    result={}
    for p in records:
        k=key(p["title"])
        filename=index.get(k)
        if not filename or counts[k]>1:
            continue
        subpath="/master/Named_Boxarts/"+quote(filename,safe="")
        result[p["id"]]={"id":p["id"],"title":p["title"],"asset":"https://raw.githubusercontent.com/libretro-thumbnails/"+repository+subpath,
            "fallback":None,"kind":"cover","source":"https://github.com/libretro-thumbnails/"+repository+"/blob"+subpath,
            "provider":"Libretro Thumbnails","author":"Original game publisher / Libretro thumbnail contributors",
            "license":None,"licenseUrl":None,"remote":True}
    return result

def records_from(name):
    p=ROOT/"data"/name
    if not p.exists():
        return []
    data=json.loads(p.read_text(encoding="utf-8"))
    return data if isinstance(data,list) else data.get("ports",[])

def main():
    previous=json.loads(TARGET.read_text(encoding="utf-8")) if TARGET.exists() else {"groups":{}}
    groups=previous.get("groups",{})
    pm=records_from("snapshot.json")
    try:
        if pm:
            found=pm_refs(read_json(PM_URL),pm)
            if len(found)<max(1,len(pm)//2):
                raise ValueError("Incomplete PortMaster image metadata")
            groups["PortMaster"]=found
            print(f"PortMaster image references: {len(found)}")
    except (OSError,ValueError,KeyError,TypeError) as e:
        print(f"PortMaster artwork metadata unavailable: {e}; retaining previous references")
    games=records_from("wikidata-snapshot.json")+records_from("oldbits-curated.json")
    for platform,repository in SYSTEMS.items():
        # Keep separate providers when the same game exists as both a port and an emulator listing.
        matches=[p for p in games if p.get("platform")==platform]
        if not matches:
            continue
        try:
            entries=libretro_tree(repository)
            found={}
            for provider in {p["provider"] for p in matches}:
                found.update(libretro_refs([p for p in matches if p["provider"]==provider],repository,entries))
            groups[platform]=found
            print(f"Libretro {platform}: {len(found)} matching cover references")
        except (OSError,ValueError,KeyError,TypeError) as e:
            print(f"Libretro {platform} unavailable: {e}; retaining previous references")
    ids={p["id"] for p in pm+games}
    groups={name:{i:a for i,a in entries.items() if i in ids} for name,entries in groups.items()}
    data={"schema":1,"groups":groups}
    temp=TARGET.with_suffix(".tmp")
    temp.write_text(json.dumps(data,ensure_ascii=False,separators=(",",":")),encoding="utf-8")
    os.replace(temp,TARGET)
    print("External image references:",sum(len(g) for g in groups.values()))

if __name__=="__main__":
    main()

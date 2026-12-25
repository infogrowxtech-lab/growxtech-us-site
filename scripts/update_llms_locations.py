#!/usr/bin/env python3
"""
Regenerates the "## Locations" section of llms.txt from the location-*.html
pages that exist at the repo root, and sets the "Last updated:" line to today.
Safe to re-run. Run from repo root: python3 scripts/update_llms_locations.py
"""
import datetime, glob, json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LLMS = os.path.join(ROOT, "llms.txt")
REG = {r["slug"]: r for r in json.load(open(os.path.join(ROOT, "scripts", "locations_registry.json")))}
COUNTRY = {"USA": "United States", "Canada": "Canada", "Australia": "Australia"}
CA = (", ON", ", BC", ", AB", ", QC", ", MB", ", SK", ", NS", ", NB")
AU = (", NSW", ", VIC", ", QLD", ", SA", ", ACT", ", TAS")

groups = {"United States": [], "Canada": [], "Australia": []}
for f in sorted(glob.glob(os.path.join(ROOT, "location-*.html"))):
    html = open(f, encoding="utf-8").read()
    m = re.search(r"<title>IT &(?:amp;)? Tech Job Placement in (.*?) \| Growx", html)
    if not m:
        continue
    name = m.group(1).replace("&amp;", "&")
    slug = os.path.basename(f)[9:-5]
    if slug in REG:
        country = COUNTRY[REG[slug]["country"]]
    elif name.endswith(CA):
        country = "Canada"
    elif name.endswith(AU):
        country = "Australia"
    else:
        country = "United States"
    groups[country].append(f"[{name}](https://growxtech-it.us/location-{slug})")

total = sum(len(v) for v in groups.values())
lines = "\n".join(f"- {c} ({len(v)}): " + ", ".join(v) for c, v in groups.items() if v)
section = f"""## Locations

Growx works with candidates across the US, Canada, and Australia, entirely remotely. It does not have a local office in any of the cities below except the head offices listed above. There are {total} city pages, all listed at [/locations](https://growxtech-it.us/locations):

{lines}

These pages describe the local tech job market (major employers, industry character); they do not claim a specific number of Growx placements per city.

"""
s = open(LLMS, encoding="utf-8").read()
s = re.sub(r"## Locations\n.*?\n\n(?=## )", lambda m: section, s, count=1, flags=re.S)
today = datetime.date.today().isoformat()
if "Last updated:" in s:
    s = re.sub(r"Last updated: \S+", f"Last updated: {today}", s, count=1)
else:
    s = re.sub(r"(\n> [^\n]+\n)", lambda m: m.group(1) + f"\nLast updated: {today}\n", s, count=1)
open(LLMS, "w", encoding="utf-8").write(s)
print(f"updated llms.txt Locations section ({total} city pages)")

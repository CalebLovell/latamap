"""Mark whole colonial governments as COLONIAL instead of left, center or right.

Run last, from the repo root: python3 research/scripts/colonies.py

A colonial government is an entry that names a territory or office rather than a person (a viceroyalty, a captaincy
general, colonial Brazil, French Saint-Domingue) and has a colony ruler type. One entry can cover centuries, so left
or right says nothing about it. Named governors and occupations keep their rating. Replaces the "colonial and royal
governments" rule in biographies.py for these entries. Safe to run again.
"""

import re
from pathlib import Path

COLONIAL = {
    3000, 1000, 4000, 6000, 7000, 7002, 8000, 9000, 10000, 10001, 10002, 11000, 12000, 13000, 15000, 15002, 16000,
    18000, 19000, 20000, 21000, 22000, 25000, 26047, 27000, 27003, 27075,
}

found = set()
for path in sorted(Path("prisma/seed").glob("*.ts")):
    text = path.read_text()

    def mark(match: re.Match) -> str:
        block = match.group(0)
        leader = int(match.group(1))
        if leader not in COLONIAL:
            return block
        assert re.search(r"rulerType: `\w+Colony`", block), leader
        found.add(leader)
        block = re.sub(r"leaning: leanings\.\w+", "leaning: leanings.COLONIAL", block)
        block = re.sub(r"leaningSource: `\w+`", "leaningSource: `none`", block)
        return re.sub(r"leaningSourceUrl:\s*(`[^`]*`|null)", "leaningSourceUrl: null", block)

    new = re.sub(r"\{\s*id: (\d+),.*?\n\t?\}", mark, text, flags=re.S)
    if new != text:
        path.write_text(new)

assert found == COLONIAL, COLONIAL - found
print(f"{len(found)} colonial governments")

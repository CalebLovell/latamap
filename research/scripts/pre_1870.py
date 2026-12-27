"""Rate leaders who took office before 1870, from Wikipedia pages about parties of that era.
Usage: python -I pre_1870.py <repo root>
Reads research/pre-1870-leanings.csv, collected by hand in December 2026 with the wording rule of wikipedia_parties.py. Mostly the party's page; for Falcon and Gual (Venezuela)
the party named on their own page, and for Nicaragua's Republican Party the leaders' own pages.
Left out: parties that still exist and whose page only gives today's position (Colombia, Panama, Uruguay, US Democrats and Republicans), and parties founded after the leader's term.
"""
import csv, glob, re, sys
repo = sys.argv[1]
rows = {int(r["id"]): r for r in csv.DictReader(open(f"{repo}/research/pre-1870-leanings.csv", encoding="utf-8"))}
assert all(r["took_office"] < "1870" for r in rows.values())
pat = re.compile(r"(\bid:\s*(\d+),(?:(?!\bid:).)*?\n\t+leaning: leanings\.)\w+(,\n\t+leaningSource: )`\w+`(,\n\t+leaningSourceUrl:)\s*(?:null|source|`[^`]*`)(,\n)", re.S)
done = set()
def rep(m):
    if (i := int(m.group(2))) not in rows: return m.group(0)
    done.add(i)
    return f"{m.group(1)}{rows[i]['new']}{m.group(3)}`wikipedia`{m.group(4)} `{rows[i]['source_url']}`{m.group(5)}"
for f in glob.glob(f"{repo}/prisma/seed/*.ts"):
    txt = open(f, encoding="utf-8").read()
    if (res := pat.sub(rep, txt)) != txt: open(f, "w", encoding="utf-8", newline="").write(res)
print(len(done), "rated; not written:", set(rows) - done)

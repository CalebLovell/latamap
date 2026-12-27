"""Add leaningSource / leaningSourceUrl to every seed leader.
herre = coded from Herre's Global Leader Ideology dataset (leader matched on a Dec 31 in office); otherwise latamap (Wikipedia-based).
Usage: python -I annotate_sources.py <seed.json from dump.ts> <global_leader_ideologies.csv> <repo root>
"""
import csv, json, re, sys, glob, unicodedata, collections
from urllib.parse import quote
seedp, glip, repo = sys.argv[1:4]
seed = json.load(open(seedp, encoding="utf-8"))
def norm(s): return unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()
def match(n, s): return any(w in norm(s) for w in norm(n).replace("-", " ").split() if len(w) > 3)
PROFILES = {"Argentina", "Chile", "Colombia", "Costa Rica", "Ecuador", "Guatemala", "Mexico", "Nicaragua", "Paraguay", "Peru", "Trinidad and Tobago"}
def profile(country, kind):
    name = "United States" if country == "United States of America" else country
    file = name if name in PROFILES or name == "United States" else f"{name} {kind}"
    return "https://github.com/bastianherre/global-leader-ideologies/blob/main/" + quote(f"Country profiles/pdf/{file}.pdf")
GOOD = {"leftist", "centrist", "rightist"}
herre = {}
for r in csv.DictReader(open(glip, encoding="utf-8")):
    d = f'{r["year"]}-12-31T12:00'
    c = [l for l in seed if l["country"] == r["country_name"] and l["took"] <= d and (l["left"] is None or l["left"] > d)]
    if not c: continue
    l = max(c, key=lambda x: x["took"])
    if match(r["leader"], l["name"]) and r["leader_ideology"] in GOOD: herre[l["id"]] = profile(l["country"], "leader")
    elif not match(r["leader"], l["name"]) and match(r["hog"], l["name"]) and r["hog_ideology"] in GOOD: herre.setdefault(l["id"], profile(l["country"], "hog"))
pat = re.compile(r"(\bid:\s*(\d+),.*?\n(\t+)leaning:[^\n]*\n)", re.S)
count = collections.Counter()
for f in glob.glob(f"{repo}/prisma/seed/*.ts"):
    txt = open(f, encoding="utf-8").read()
    if "leaningSource" in txt or "leaning:" not in txt: continue
    def rep(m):
        i, ind = int(m.group(2)), m.group(3)
        if i in herre:
            count["herre"] += 1
            return m.group(1) + f"{ind}leaningSource: `herre`,\n{ind}leaningSourceUrl: `{herre[i]}`,\n"
        count["latamap"] += 1
        return m.group(1) + f"{ind}leaningSource: `latamap`,\n{ind}leaningSourceUrl: source,\n"
    open(f, "w", encoding="utf-8", newline="").write(pat.sub(rep, txt))
print(dict(count))

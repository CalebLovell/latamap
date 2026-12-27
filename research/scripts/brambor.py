"""Rate leaders who took office before 1945 from Brambor, Lindvall & Stjernquist (2017), Ideology of Heads of Government v1.5.
Leaders are matched on country, surname and overlapping dates. Ratings that no dataset backs become UNRATED and NONE is kept.
Leaders rated by Herre, or who took office from 1945 on, are left alone, except that MILITARY and MONARCHY (not leanings) always go.
Usage: python -I brambor.py <seed.json from dump.ts> <HoG_dataset_leader_year_v1.5.xls> <repo root>   (needs pandas and xlrd)
Data: https://heads-of-government.github.io/download.html
"""
import collections, csv, glob, json, re, sys, unicodedata
import pandas as pd
seedp, hogp, repo = sys.argv[1:4]
seed = json.load(open(seedp, encoding="utf-8"))
COUNTRY = {"United States": "United States of America"}
# Puerto Rico's seed leaders are the US presidents.
SAME_LEADERS = {"Puerto Rico": "United States of America"}
# Spellings in the dataset that differ from ours.
SPELLING = {"balcameda": "balmaceda"}
RATING = {"L": "LEFT", "C": "CENTRIST", "R": "RIGHT"}
NAMES = {0: "NONE", 2: "LEFT", 4: "CENTRIST", 6: "RIGHT", 8: "MILITARY", 9: "MONARCHY"}
# Given names and titles that would match unrelated leaders.
IGNORE = set("jose juan maria luis carlos manuel francisco antonio pedro miguel jorge rafael ramon joaquin julio fernando alberto alfredo eduardo enrique federico felipe santiago domingo vicente tomas andres pablo jesus angel cesar hector hugo mario ricardo roberto victor daniel gabriel ignacio emilio ernesto eugenio gustavo adolfo alejandro augusto benito bernardo john james william george franklin theodore united republic states colombia granada confederation armed forces junta government council peru chile".split())
def words(s):
    s = unicodedata.normalize("NFKD", str(s)).encode("ascii", "ignore").decode().lower()
    return {SPELLING.get(w, w) for w in re.findall(r"[a-z]+", s) if len(w) > 3 and w not in IGNORE}
data = pd.read_excel(hogp)
data["country"] = data.cname.replace(COUNTRY)
terms = collections.defaultdict(list)
for (country, name, start, end), rows in data.groupby(["country", "hogname", "hogindate", "hogoutdate"]):
    mode = rows.hogideo.dropna().mode()
    terms[country].append((words(name), name, pd.to_datetime(start, format="%d%b%Y"), pd.to_datetime(end, format="%d%b%Y"), mode.iloc[0] if len(mode) else None))
def match(l):
    took, left = pd.Timestamp(l["took"][:10]), pd.Timestamp((l["left"] or "2030-01-01")[:10])
    found = []
    for w, name, start, end, code in terms[SAME_LEADERS.get(l["country"], l["country"])]:
        shared, days = len(w & words(l["name"])), (min(left, end) - max(took, start)).days
        if shared and days >= -31: found.append((shared, days, name, code or ""))
    return max(found) if found else None
new, log = {}, []
for l in seed:
    old = NAMES[l["leaning"]]
    late = l["took"] >= "1945"
    if l["leaningSource"] == "herre" or (late and l["leaning"] < 8): continue
    m = None if late else match(l)
    if m and m[3] in RATING: new[l["id"]] = (RATING[m[3]], "brambor", "`https://heads-of-government.github.io`")
    elif old != "NONE": new[l["id"]] = ("UNRATED", "none", "null")
    else: continue
    log.append([l["country"], l["id"], l["name"], l["party"], l["took"][:10], (l["left"] or "")[:10], old, new[l["id"]][0], m[2] if m and m[3] in RATING else "", m[3] if m else ""])
pat = re.compile(r"(\bid:\s*(\d+),(?:(?!\bid:).)*?\n\t+leaning: leanings\.)\w+(,\n\t+leaningSource: )`\w+`(,\n\t+leaningSourceUrl: )[^\n]*(,\n)", re.S)
done = set()
def rep(m):
    i = int(m.group(2))
    if i not in new: return m.group(0)
    done.add(i)
    leaning, source, url = new[i]
    return f"{m.group(1)}{leaning}{m.group(3)}`{source}`{m.group(4)}{url}{m.group(5)}"
for f in glob.glob(f"{repo}/prisma/seed/*.ts"):
    txt = open(f, encoding="utf-8").read()
    out = pat.sub(rep, txt)
    if out != txt: open(f, "w", encoding="utf-8", newline="").write(out)
with open(f"{repo}/research/brambor-ratings.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f, lineterminator="\n")
    w.writerow(["country", "id", "name", "party", "took_office", "left_office", "old", "new", "brambor_name", "brambor_code"])
    w.writerows(log)
print(collections.Counter(v[0] for v in new.values()), "not written directly (Puerto Rico leaders copied from usa.ts):", set(new) - done)
print("changed:", sum(r[6] != r[7] for r in log if r[8]), "of", sum(bool(r[8]) for r in log), "brambor ratings")

"""Fill gaps left by broad.py from data already used, and add each leader's government form (military, monarchy, colony, occupation) from V-Dem.
Usage: python -I easy_gains.py <seed.json from dump.ts> <HoG_dataset_leader_year_v1.5.xls> <vdem.RData> <repo root>
V-Dem v16: https://github.com/vdeminstitute/vdemdata/blob/master/data/vdem.RData (needs `rdata`)

Leaning, only for unrated leaders from 1870 on, in this order:
  0. Panama before November 1903 was part of Colombia: its entries copy the same president's Colombian entry.
  1. Brambor et al. rate the leader directly (from 1945; earlier years are already applied by brambor.py).
  2. The same person is rated in another term (SAME_PERSON, checked by hand).
  3. Every rated leader of the same party within 10 years has the same rating. The nearest one's source is cited.
Government form, `rulerType`, for a leader's whole term:
  - colony and occupation: V-Dem's regime name or the head of state's title; monarchy: V-Dem title Emperor.
  - military: V-Dem alone decides, for every leader whether or not they have a leaning. Any one of:
      V-Dem names the regime military; V-Dem says the armed forces appointed the leader; its military index (v2x_ex_military, power
      based on the use or threat of military force) is above 0.5 in at least half of the years in office.
    The index is yearly, so for terms under six months that V-Dem does not list, it only counts if the seed name or party is a junta or armed force.
"""
import collections, csv, datetime, glob, json, re, sys, unicodedata, warnings
import pandas as pd, rdata
warnings.filterwarnings("ignore")
seedp, hogp, vdemp, repo = sys.argv[1:5]
seed = json.load(open(seedp, encoding="utf-8"))
NAMES = {0: "NONE", 2: "LEFT", 4: "CENTRIST", 6: "RIGHT", 10: "UNRATED"}
def words(s):
    plain = unicodedata.normalize("NFD", str(s)).encode("ascii", "ignore").decode().lower()
    return {w for w in re.findall("[a-z]+", plain) if len(w) > 3}
def day(s, default="2026-12-31"): return datetime.date.fromisoformat((s or default)[:10])

# --- Leaning ---
hog = pd.read_excel(hogp)
hog = hog[hog.hogideo.isin(list("LCR"))]
hog["start"], hog["end"] = pd.to_datetime(hog.hogindate, errors="coerce"), pd.to_datetime(hog.hogoutdate, errors="coerce")
def brambor(l):
    if l["took"] < "1945": return None
    took, left = pd.Timestamp(l["took"][:10]), pd.Timestamp((l["left"] or "2026-12-31")[:10])
    best = [(len(words(r.hogname) & words(l["name"])), (min(left, r.end) - max(took, r.start)).days, r.hogideo, r.hogname)
        for r in hog[hog.cname == l["country"]].itertuples() if pd.notna(r.start) and pd.notna(r.end)]
    best = [b for b in best if b[0] >= 1 and b[1] >= 0]
    return max(best)[2:] if best else None
# unrated term -> rated term of the same person (juntas: of the member who then ruled alone)
SAME_PERSON = {16063: 16067, 20060: None, 20074: None, 20065: None, 11084: None, 22051: 22060, 3048: 3050, 3060: None, 3064: 3065, 3066: 3069, 3073: 3074, 3081: 3082, 3083: 3084,
    1081: 1082, 25048: None, 9012: None, 15060: None, 15064: None}
byid = {l["id"]: l for l in seed}
# Same party name, but not the same politics or not really a member.
PARTY_SKIP = {"Daniel Fignolé", "Rosalía Arteaga", "Adolfo de la Huerta"}
def rated(l): return l["leaning"] in (2, 4, 6)
def distance(a, b): return max((day(a["took"]) - day(b["left"])).days, (day(b["took"]) - day(a["left"])).days, 0)
def same_person(l):
    if l["id"] not in SAME_PERSON: return None
    if target := byid.get(SAME_PERSON[l["id"]]):
        assert rated(target) and len(words(target["name"]) & words(l["name"])) >= 2, (l["name"], target["name"])
        return target
    terms = [o for o in seed if rated(o) and o["countryId"] == l["countryId"] and len(words(o["name"]) & words(l["name"])) >= 2]
    return min(terms, key=lambda o: distance(l, o))
def same_party(l):
    if l["name"] in PARTY_SKIP or re.search("independ|armed|milit|junta|government|non-part|national council|council", (l["party"] + l["name"]).lower()): return None
    near = [o for o in seed if rated(o) and o["countryId"] == l["countryId"] and o["party"] == l["party"] and distance(l, o) <= 3653]
    return min(near, key=lambda o: distance(l, o)) if near and len({o["leaning"] for o in near}) == 1 else None
def colombian(l):
    if l["country"] != "Panama" or l["took"] >= "1903-11-03": return None
    o = max((o for o in seed if o["country"] == "Colombia"), key=lambda o: min(day(l["left"]), day(o["left"])) - max(day(l["took"]), day(o["took"])))
    assert words(o["name"]) & words(l["name"]), (l["name"], o["name"])
    return o if rated(o) else None
new, log = {}, []
for l in seed:
    if l["leaning"] == 0 and re.search("armed forces|junta|directory", l["party"].lower()):
        out = ("UNRATED", "none", None, "junta, no ideology recorded")
    elif l["leaning"] != 10 or l["took"] < "1870": continue
    elif o := colombian(l): out = (NAMES[o["leaning"]], o["leaningSource"], o["leaningSourceUrl"], "part of Colombia, same president")
    elif r := brambor(l): out = ({"L": "LEFT", "C": "CENTRIST", "R": "RIGHT"}[r[0]], "brambor", "https://heads-of-government.github.io", f"rated directly as {r[1]}")
    elif o := same_person(l): out = (NAMES[o["leaning"]], o["leaningSource"], o["leaningSourceUrl"], f"same person, term from {o['took'][:10]}")
    elif o := same_party(l): out = (NAMES[o["leaning"]], o["leaningSource"], o["leaningSourceUrl"], f"same party, {o['name']} from {o['took'][:10]}")
    else: continue
    new[l["id"]] = out
    log.append([l["country"], l["id"], l["name"], l["party"], l["took"][:10], (l["left"] or "")[:10], NAMES[l["leaning"]], *out])

# --- Government form ---
v = list(rdata.read_rda(vdemp).values())[0]
v = v[["country_name", "year", "v2exnamhos", "v2extithos", "v2expathhs", "v2x_ex_military", "v2reginfo"]]
rows = {(r.country_name, int(r.year)): r for r in v.itertuples()}
regimes = collections.defaultdict(set)
for r in v.itertuples():
    if m := re.match(r"(.*?)\s*\((\d\d)/(\d\d)/(\d{4}) - (\d\d)/(\d\d)/(\d{4})\)", str(r.v2reginfo)):
        g = m.groups(); regimes[r.country_name].add((g[0], f"{g[3]}-{g[2]}-{g[1]}", f"{g[6]}-{g[5]}-{g[4]}"))
FRENCH = {15000, 15001, 15002, 10001}
SPANISH_1861 = {10019, 10020}  # V-Dem: Spanish Colony of Santo Domingo, 1861-1865
MONARCHS = {"First Mexican Empire", "Second Mexican Empire", "Empire of Brazil", "First Empire of Haiti", "Second Empire of Haiti"}
def form(l):
    a, b = day(l["took"]), day(l["left"]); mid = str(a + (b - a) / 2)
    country = "Colombia" if l["country"] == "Panama" and l["took"] < "1903-11" else l["country"]
    names = [n for n, s, e in regimes[country] if s <= mid <= e]
    if l["party"] == "Kingdom of Spain" or l["id"] in SPANISH_1861: return "spanishColony", "; ".join(names)
    if l["party"] == "Portuguese Empire": return "portugueseColony", ""
    if l["id"] in FRENCH: return "frenchColony", "; ".join(names)
    if l["party"] == "Republic of Haiti" and l["country"] == "Dominican Republic": return "haitianRule", "Commanders of Haitian Forces"
    if l["party"] in MONARCHS or l["party"].startswith("Royal House of Agust"): return "monarchy", "title: Emperor or regent"
    # An occupation label needs at least half of the term, so not Juarez, who V-Dem also lists as governing on his own.
    # Sam fell the day before US troops landed on 28 July 1915, but V-Dem dates that occupation from January.
    if l["id"] != 15037:
        names_half = {n for n, s, e in regimes[country] if (min(b, day(e)) - max(a, day(s))).days * 2 >= (b - a).days}
        if us := [n for n in names if n in names_half and re.match(r"(US|United States) (\(and OAS\) )?occupation", n, re.I)]: return "usOccupation", us[0]
        if other := [n for n in names if n in names_half and re.search(r"^occupied|occupation", n, re.I)]: return "foreignOccupation", other[0]
    if mil := [n for n in names if "milit" in n.lower()]: return "military", mil[0]
    years = [r for y in range(a.year, b.year + 1) if (r := rows.get((country, y))) and r.v2x_ex_military == r.v2x_ex_military]
    own = [r for r in years if len(words(r.v2exnamhos) & words(l["name"])) >= 2]
    if any(r.v2expathhs == 5 and r.v2x_ex_military > 0.5 for r in own): return "military", "head of state appointed by the military"
    if not own and (b - a).days < 183 and not re.search("armed forces|military|junta|national guard", (l["party"] + l["name"]).lower()): return None
    scores = [r.v2x_ex_military for r in own or years]
    if scores and sum(x > 0.5 for x in scores) * 2 >= len(scores):
        return "military", f"military index up to {max(scores):.2f}" + ("" if own else " (leader not listed by V-Dem)")
    return None
forms = {l["id"]: f for l in seed if (f := form(l))}

# --- Write ---
pat = re.compile(r"(\bid:\s*(\d+),(?:(?!\bid:).)*?\n(\t+)leaning: leanings\.)(\w+)(,\n\t+leaningSource: )(`\w+`)(,\n\t+leaningSourceUrl:)(\s*(?:null|source|`[^`]*`))(,\n)(?:\t+rulerType: `\w+`,\n)?", re.S)
done = set()
def rep(m):
    i = int(m.group(2)); done.add(i)
    leaning, source, url = m.group(4), m.group(6), m.group(8)
    if i in new: leaning, source, url = new[i][0], f"`{new[i][1]}`", f" `{new[i][2]}`" if new[i][2] else " null"
    ruler = f"{m.group(3)}rulerType: `{forms[i][0]}`,\n" if i in forms else ""
    return f"{m.group(1)}{leaning}{m.group(5)}{source}{m.group(7)}{url}{m.group(9)}{ruler}"
for f in glob.glob(f"{repo}/prisma/seed/*.ts"):
    txt = open(f, encoding="utf-8").read()
    if (res := pat.sub(rep, txt)) != txt: open(f, "w", encoding="utf-8", newline="").write(res)
def table(name, head, body):
    with open(f"{repo}/research/{name}", "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n"); w.writerow(head); w.writerows(body)
table("easy-gains-leaning.csv", ["country", "id", "name", "party", "took_office", "left_office", "old", "new", "source", "source_url", "basis"], log)
table("government-forms.csv", ["country", "id", "name", "party", "took_office", "left_office", "form", "v_dem_basis"],
    [[l["country"], l["id"], l["name"], l["party"], l["took"][:10], (l["left"] or "")[:10], *forms[l["id"]]] for l in seed if l["id"] in forms])
print(collections.Counter((r[7], r[10].split(",")[0].split(" as ")[0]) for r in log), collections.Counter(f[0] for f in forms.values()), "not written:", (set(new) | set(forms)) - done)

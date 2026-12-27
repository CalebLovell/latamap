import csv, json, re, sys, glob, unicodedata, collections, os
S, REPO = sys.argv[1], sys.argv[2]
seed = json.load(open(f"{S}/data/seed.json", encoding="utf-8"))
def norm(s): return unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()
NAME = {0:"NONE",1:"FAR_LEFT",2:"LEFT",3:"CENTER_LEFT",4:"CENTRIST",5:"CENTER_RIGHT",6:"RIGHT",7:"FAR_RIGHT",8:"MILITARY",9:"MONARCHY"}
COLLAPSE = {1:2,2:2,3:2,4:4,5:6,6:6,7:6,0:0,8:8,9:9}
G = {"leftist":2,"centrist":4,"rightist":6}
gli = [r for r in csv.DictReader(open(f"{S}/data/gli.csv", encoding="utf-8"))]
def match(name, seedname):
    return any(w in norm(seedname) for w in norm(name).replace("-"," ").split() if len(w) > 3)
votes = collections.defaultdict(collections.Counter); gnames = collections.defaultdict(set); unmatched = collections.defaultdict(set)
for r in gli:
    d = f'{r["year"]}-12-31T12:00'
    c = [l for l in seed if l["country"] == r["country_name"] and l["took"] <= d and (l["left"] is None or l["left"] > d)]
    if not c: continue
    l = max(c, key=lambda x: x["took"])
    if match(r["leader"], l["name"]): v = r["leader_ideology"]; gnames[l["id"]].add(r["leader"])
    elif match(r["hog"], l["name"]): v = r["hog_ideology"]; gnames[l["id"]].add(r["hog"]+" (hog)")
    else: unmatched[l["id"]].add(f'{r["leader"]} / {r["hog"]}'); continue
    votes[l["id"]][v] += 1
plan = {}; log = []
for l in seed:
    old = l["leaning"]; y = l["took"][:4]
    if l["id"] in votes:
        v, n = votes[l["id"]].most_common(1)[0]
        if v in G: new, why = G[v], "herre"
        else: new, why = COLLAPSE[old], f"herre:{v}-kept"
        if len(votes[l["id"]]) > 1: why += f" (mixed {dict(votes[l['id']])})"
    else:
        new = COLLAPSE[old]
        if l["took"] >= "2021": why = "post-2020-self-coded"
        elif l["id"] in unmatched: why = "herre-different-leader-kept"
        elif "1945" <= y <= "2020" or (l["left"] or "9999") >= "1945": why = "not-in-herre-kept" if l["took"] >= "1945" else "pre-1945-collapsed"
        else: why = "pre-1945-collapsed"
    plan[l["id"]] = new
    if new != old or why.startswith("herre-diff") or why.startswith("not-in"):
        log.append([l["country"], l["id"], l["name"], l["party"], l["tookOffice"], l["leftOffice"] or "", NAME[old], NAME[new], why, "; ".join(sorted(gnames[l["id"]])) or "; ".join(sorted(unmatched[l["id"]]))])
# rewrite seed files
pat = re.compile(r"(\bid:\s*(\d+),.*?\bleaning:\s*)(leanings\.\w+|\d+)", re.S)
changed = 0
for f in glob.glob(f"{REPO}/prisma/seed/*.ts"):
    txt = open(f, encoding="utf-8").read()
    def rep(m):
        global changed
        i = int(m.group(2))
        if i not in plan: return m.group(0)
        new = f"leanings.{NAME[plan[i]]}"
        if m.group(3) != new: changed += 1
        return m.group(1) + new
    new = pat.sub(rep, txt)
    if new != txt:
        if "import { leanings }" not in new and "leanings." in new: print("WARN no import", f)
        open(f, "w", encoding="utf-8", newline="").write(new)
os.makedirs(f"{REPO}/research", exist_ok=True)
with open(f"{REPO}/research/leaning-changes.csv", "w", newline="", encoding="utf-8") as fh:
    w = csv.writer(fh); w.writerow(["country","id","name","party","took_office","left_office","old","new","reason","herre_names"]); w.writerows(log)
print("text replacements:", changed)
print(collections.Counter(r[8].split(" (")[0] for r in log))
print("herre flips:", sum(1 for r in log if r[8].startswith("herre") and r[6]!=r[7] and {COLLAPSE[[k for k,v in NAME.items() if v==r[6]][0]], [k for k,v in NAME.items() if v==r[7]][0]} not in ({2},{4},{6})))

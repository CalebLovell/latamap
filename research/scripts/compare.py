import csv, json, sys, unicodedata, collections
S=sys.argv[1]
seed=json.load(open(f"{S}/data/seed.json",encoding="utf-8"))
def norm(s): return unicodedata.normalize("NFKD",s).encode("ascii","ignore").decode().lower()
cat={0:"none",1:"left",2:"left",3:"left",4:"center",5:"right",6:"right",7:"right",8:"military",9:"monarchy"}
g={"leftist":"left","centrist":"center","rightist":"right"}
vp={"far-left":"left","left":"left","center-left":"left","center":"center","center-right":"right","right":"right","far-right":"right"}
rows=[r for r in csv.DictReader(open(f"{S}/data/gli.csv",encoding="utf-8")) if r["region"]=="Latin America and Caribbean" or r["country_name"]=="United States of America"]
agg=collections.OrderedDict()
for r in rows:
    y=int(r["year"]); d=f"{y}-12-31T12:00"
    cands=[l for l in seed if l["country"]==r["country_name"] and l["took"]<=d and (l["left"] is None or l["left"]>d)]
    if not cands: continue
    l=max(cands,key=lambda x:x["took"])
    key=l["id"]
    a=agg.setdefault(key,{"country":l["country"],"name":l["name"],"party":l["party"],"seed":cat[l["leaning"]],"seedraw":l["leaning"],"years":[],"gli":collections.Counter(),"dpi":collections.Counter(),"vp":collections.Counter(),"gliname":set(),"namematch":False})
    a["years"].append(y)
    a["gli"][g.get(r["leader_ideology"],r["leader_ideology"])]+=1
    a["dpi"][g.get(r["execrlc_dpi"],r["execrlc_dpi"])]+=1
    a["vp"][vp.get(r["hog_party_lr_ord_vdem"].strip().lower(),r["hog_party_lr_ord_vdem"].strip())]+=1
    a["gliname"].add(r["leader"])
    sur=[w for w in norm(r["leader"]).replace("-"," ").split() if len(w)>3]
    if any(w in norm(l["name"]) for w in sur): a["namematch"]=True
out=[]
for k,a in agg.items():
    gl=a["gli"].most_common(1)[0][0]; dp=a["dpi"].most_common(1)[0][0]; v=a["vp"].most_common(1)[0][0]
    a["gli_top"],a["dpi_top"],a["vp_top"]=gl,dp,v
    a["agree_gli"]= gl==a["seed"]
    out.append(a)
with open(f"{S}/data/comparison.csv","w",newline="",encoding="utf-8") as f:
    w=csv.writer(f); w.writerow(["country","seed_name","party","seed","gli","dpi","vparty","years","gli_leader_names","name_match"])
    for a in out: w.writerow([a["country"],a["name"],a["party"],a["seed"],a["gli_top"],a["dpi_top"],a["vp_top"],f'{min(a["years"])}-{max(a["years"])}',"; ".join(sorted(a["gliname"])),a["namematch"]])
print("leaders compared:",len(out),"| name-matched:",sum(a["namematch"] for a in out))
m=[a for a in out if a["namematch"]]
print(collections.Counter((a["seed"],a["gli_top"]) for a in m).most_common())

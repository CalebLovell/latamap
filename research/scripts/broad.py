"""Rate leaders from 1870 on by overall political leaning where a source measures it, then by economic policy only, else UNRATED.
Order: Huber & Stephens (president's party, 1945-2012) > Wiesehomeier expert surveys (2006, 2015) > KAS report > existing Herre/Brambor rating
> Herre for the same person's earlier term > DPI party. Hand-checked exceptions are listed below.
Usage: python -I broad.py <seed.json from dump.ts> <LAPolitical-Jan-2016.xlsx> <dir with 2006/ and 2015/ survey .dta> <repo root>
Data: https://huberandstephens.web.unc.edu/common-works/data/ , https://wiesehomeier.net/prepps/previous-rounds/
"""
import collections, csv, glob, json, re, sys, warnings
import pandas as pd
warnings.filterwarnings("ignore")
seedp, hsp, wdir, repo = sys.argv[1:5]
seed = json.load(open(seedp, encoding="utf-8"))
URL = {
    "huberStephens": "https://huberandstephens.web.unc.edu/common-works/data/",
    "wiesehomeier": "https://wiesehomeier.net/prepps/previous-rounds/",
    "kas": "https://www.kas.de/en/web/auslandsinformationen/artikel/detail/-/content/latin-america-s-party-landscape-shifts-to-the-right",
    "dpi": "https://data.iadb.org/dataset/the-database-of-political-institutions-dpi-2023",
}
NAMES = {0: "NONE", 2: "LEFT", 4: "CENTRIST", 6: "RIGHT", 10: "UNRATED"}

# --- Huber & Stephens: `execpart`, the orientation of the executive's party in each democratic year ---
HS_COUNTRY = {"CostaRica": "Costa Rica", "Dominican": "Dominican Republic", "ElSalvado": "El Salvador"}
HS_RATING = {1: "LEFT", 2: "LEFT", 6: "LEFT", 7: "LEFT", 3: "CENTRIST", 8: "CENTRIST", 4: "RIGHT", 5: "RIGHT", 9: "RIGHT", 10: "RIGHT"}
hs = pd.read_excel(hsp)
hs["country"] = hs.country.replace(HS_COUNTRY)
execpart = {(r.country, int(r.year)): int(r.execpart) for r in hs.itertuples() if pd.notna(r.execpart)}
# The dataset rates the executive's party, so it says nothing about soldiers, councils and independents: its code for the year is the elected
# president's party. They go to the next source.
NO_PARTY = r"^independent|armed forces|national council"
# Codes 2 (center-left) in the yearly data, but the codebook lists the party (PUSC) as center-right.
HS_FIX = {("Costa Rica", "Abel Pacheco de La Espriella"): "RIGHT"}
# The survey scored this president in person and lands on the opposite side of the party code.
SURVEY_FIRST = {("Guatemala", "Otto Pérez Molina")}
def huber(l):
    key = (l["country"], l["name"])
    if re.search(NO_PARTY, l["party"], re.I) or key in SURVEY_FIRST or l["took"] < "1940": return None
    if key in HS_FIX: return HS_FIX[key]
    took, left = pd.Timestamp(l["took"][:10]), pd.Timestamp((l["left"] or "2026-12-31")[:10])
    codes = [execpart[l["country"], y] for y in range(max(took.year, 1945), min(left.year, 2012) + 1)
        if (min(left, pd.Timestamp(y, 12, 31)) - max(took, pd.Timestamp(y, 1, 1))).days >= 183 and (l["country"], y) in execpart]
    return HS_RATING.get(collections.Counter(codes).most_common(1)[0][0]) if codes else None

# --- Wiesehomeier: general left-right (dimension 13), 1 to 20, split into equal thirds ---
survey = {}
for y in (2006, 2015):
    d = pd.read_stata(f"{wdir}/{y}/{y}_LA_sum.dta", convert_categoricals=False)
    for r in d[(d.Dimension == 13) & (d.Scale == 1)].itertuples(): survey[r.Country, y, r.Party] = r.Mean
# (country, start of name, took office from) -> survey entry. "Pres" is the president in person, anything else is the party.
SURVEY = {("Argentina", "Néstor Kirchner", "2003"): ("ARG", 2006, "Pres"), ("Argentina", "Cristina", "2007"): ("ARG", 2015, "Pres"), ("Argentina", "Mauricio Macri", "2015"): ("ARG", 2015, "PRO"),
    ("Argentina", "Alberto Fernández", "2019"): ("ARG", 2015, "PJ-FpV"), ("Bolivia", "Jeanine", "2019"): ("BOL", 2015, "MDS"), ("Bolivia", "Luis Arce", "2020"): ("BOL", 2015, "MAS-IPSP"),
    ("Brazil", "Michel Temer", "2016"): ("BRA", 2015, "PMDB"), ("Brazil", "Luiz", "2023"): ("BRA", 2015, "PT"), ("Chile", "Michelle", "2014"): ("CHL", 2015, "Pres"), ("Chile", "Sebastián", "2018"): ("CHL", 2015, "RN"),
    ("Colombia", "Iván Duque", "2018"): ("COL", 2015, "Centro Democrático"), ("Costa Rica", "Luis Guillermo", "2014"): ("CRI", 2015, "Pres"), ("Costa Rica", "Carlos Alvarado", "2018"): ("CRI", 2015, "PAC"),
    ("Dominican Republic", "Danilo", "2012"): ("DOM", 2015, "Pres"), ("Ecuador", "Lenín", "2017"): ("ECU", 2015, "Alianza PAIS"), ("Ecuador", "Guillermo Lasso", "2021"): ("ECU", 2015, "CREO"),
    ("El Salvador", "Salvador Sánchez", "2014"): ("SLV", 2015, "Pres"), ("Guatemala", "Otto Pérez", "2012"): ("GTM", 2015, "Pres"), ("Honduras", "Juan Orlando", "2014"): ("HND", 2015, "Pres"),
    ("Honduras", "Xiomara", "2022"): ("HND", 2015, "LIBRE"), ("Honduras", "Nasry", "2026"): ("HND", 2015, "PNH"), ("Mexico", "Enrique Pe", "2012"): ("MEX", 2015, "Pres"),
    ("Mexico", "Andrés", "2018"): ("MEX", 2015, "MORENA"), ("Mexico", "Claudia", "2024"): ("MEX", 2015, "MORENA"), ("Panama", "Juan Carlos Varela", "2014"): ("PAN", 2015, "Pres"),
    ("Panama", "Laurentino", "2019"): ("PAN", 2015, "PRD"), ("Paraguay", "Horacio", "2013"): ("PRY", 2015, "Pres"), ("Paraguay", "Mario Abdo", "2018"): ("PRY", 2015, "ANR-PC"),
    ("Paraguay", "Santiago Peña", "2023"): ("PRY", 2015, "ANR-PC"), ("Paraguay", "Pedro Alliana", "2026"): ("PRY", 2015, "ANR-PC"), ("Peru", "Manuel Merino", "2020"): ("PER", 2015, "AP"),
    ("Peru", "José Jerí", "2025"): ("PER", 2015, "SP"), ("Peru", "Keiko", "2026"): ("PER", 2015, "FP"), ("Uruguay", "Tabaré", "2015"): ("URY", 2015, "Pres"), ("Uruguay", "Luis Lacalle Pou", "2020"): ("URY", 2015, "PN"),
    ("Uruguay", "Yamandú", "2025"): ("URY", 2015, "FA"), ("Venezuela", "Nicolás", "2013"): ("VEN", 2015, "Pres"), ("Venezuela", "Delcy", "2026"): ("VEN", 2015, "PSUV")}
used = set()
def expert(l):
    for (country, name, since), key in SURVEY.items():
        if l["country"] == country and l["name"].startswith(name) and l["took"] >= since:
            used.add((country, name)); score = survey[key]
            return ("LEFT" if score <= 1 + 19 / 3 else "RIGHT" if score >= 20 - 19 / 3 else "CENTRIST"), f"{key[1]} {key[2]} {score:.1f}"
    return None

# --- Fixed ratings: (country, start of name, took office from) -> rating, source, note ---
FIXED = {("Nicaragua", "Daniel Ortega &", "2025"): ("LEFT", "huberStephens", "same person, 2007-2012"), ("Guatemala", "Bernardo", "2024"): ("LEFT", "kas", "center-left"),
    ("Argentina", "Javier", "2023"): ("RIGHT", "kas", "right"), ("Chile", "José Antonio Kast", "2026"): ("RIGHT", "kas", "right"), ("Bolivia", "Rodrigo Paz", "2025"): ("RIGHT", "kas", "center-right"),
    ("Ecuador", "Daniel Noboa", "2023"): ("RIGHT", "kas", "center-right"), ("Costa Rica", "Laura Fern", "2026"): ("RIGHT", "kas", "right"), ("Costa Rica", "Rodrigo Chaves", "2022"): ("RIGHT", "kas", "right"),
    ("Colombia", "Abelardo", "2026"): ("RIGHT", "kas", "right"), ("Colombia", "Gustavo Petro", "2022"): ("LEFT", "kas", "left"), ("Panama", "José Raúl", "2024"): ("RIGHT", "kas", "right"),
    ("United States of America", "Donald", "2025"): ("RIGHT", "herre", "same person, first term"), ("United States of America", "Joe Biden", "2021"): ("LEFT", "dpi", "Democrats"),
    ("Chile", "Gabriel Boric", "2022"): ("LEFT", "dpi", "AD"), ("Peru", "Pedro Castillo", "2021"): ("LEFT", "dpi", "Peru Libre"), ("Nicaragua", "Junta of National", "1979"): ("LEFT", "dpi", "FSLN")}
def fixed(l):
    # Puerto Rico's leaders are the US presidents.
    country = "United States of America" if l["country"] == "Puerto Rico" else l["country"]
    for (c, name, since), value in FIXED.items():
        if country == c and l["name"].startswith(name) and l["took"] >= since:
            used.add((c, name)); return value
    return None

new, log = {}, []
for l in seed:
    if l["took"] < "1870" or l["leaning"] == 0: continue
    old, source = NAMES[l["leaning"]], l["leaningSource"]
    if r := huber(l): out = (r, "huberStephens", "")
    elif r := expert(l): out = (r[0], "wiesehomeier", r[1])
    elif r := fixed(l): out = r
    elif source in ("herre", "brambor"): continue
    elif source == "latamap": out = ("UNRATED", "none", "")
    else: continue
    url = None if out[1] == "none" else URL.get(out[1]) or next(x["leaningSourceUrl"] for x in seed if x["leaningSource"] == "herre" and x["country"] == "United States of America" and x["name"] == l["name"])
    new[l["id"]] = (*out[:2], f"`{url}`" if url else "null")
    log.append([l["country"], l["id"], l["name"], l["party"], l["took"][:10], old, source, *out])
unused = {k[:2] for k in [*SURVEY, *FIXED]} - used
print("table rows never reached (rated by Huber & Stephens first, or misspelled):", unused)
pat = re.compile(r"(\bid:\s*(\d+),(?:(?!\bid:).)*?\n\t+leaning: leanings\.)\w+(,\n\t+leaningSource: )`\w+`(,\n\t+leaningSourceUrl:)\s*(?:null|source|`[^`]*`)(,\n)", re.S)
done = set()
def rep(m):
    i = int(m.group(2))
    if i not in new: return m.group(0)
    done.add(i); leaning, source, url = new[i]
    return f"{m.group(1)}{leaning}{m.group(3)}`{source}`{m.group(4)} {url}{m.group(5)}"
for f in glob.glob(f"{repo}/prisma/seed/*.ts"):
    txt = open(f, encoding="utf-8").read()
    if (res := pat.sub(rep, txt)) != txt: open(f, "w", encoding="utf-8", newline="").write(res)
with open(f"{repo}/research/broad-ratings.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f, lineterminator="\n")
    w.writerow(["country", "id", "name", "party", "took_office", "old", "old_source", "new", "new_source", "note"]); w.writerows(log)
print(collections.Counter(r[8] for r in log), "not written directly:", set(new) - done)

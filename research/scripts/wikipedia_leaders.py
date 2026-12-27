"""Rate leaders whose party in the seed data gives no rating, by following Wikipedia: list of heads of state, leader's page, party named there, party's page.
Usage: python -I wikipedia_leaders.py <seed.json from dump.ts, after wikipedia_parties.py> <repo root>
Same wording rule as wikipedia_parties.py. Where no party is named, wording that places the leader or their government counts.
Every page followed for the leaders who stay unrated is in research/unrated-trail.csv. Pages read December 2026.
"""
import csv, glob, json, re, sys
from urllib.parse import quote
seedp, repo = sys.argv[1:3]
seed = {l["id"]: l for l in json.load(open(seedp, encoding="utf-8"))}
L, R = "LEFT", "RIGHT"
CUBA = ("Liberal Party of Cuba", "Centre to centre-right", "Liberal_Party_of_Cuba", R)
GOU = ("United Officers' Group", "Center-right to far-right", "United_Officers'_Group", R)
# leader id: party or group named on Wikipedia, wording, page it is on, rating
LEADERS = {
    1062: GOU,  # named on the list of heads of state only
    1063: GOU,
    1085: ("", "\"A junta of right-wing military officers\"", "National_Reorganization_Process", R),
    3033: ("Liberal Party", "Left-wing until 1899, then centre-left", "Liberal_Party_(Bolivia)", L),
    3070: ("", "\"Described as a far-right conservative\"", "Rogelio_Miranda", R),
    3076: ("Nationalist Union of the People", "Right-wing", "Nationalist_Union_of_the_People", R),
    3079: ("", "\"A traditional right-wing coup\"", "Alberto_Natusch", R),
    9009: CUBA, 9014: CUBA, 9015: CUBA, 9016: CUBA, 9017: CUBA,
    10084: ("Dominican Revolutionary Party", "Centre to centre-left", "Dominican_Revolutionary_Party", L),
    13040: ("National Liberation Movement", "Far-right", "National_Liberation_Movement_(Guatemala)", R),  # named on the list of presidents only
    15072: ("Democratic Alliance Party", "Centre-left", "Democratic_Alliance_Party_(Haiti)", L),
    # Haiti's councils: party of the member who led them
    15077: ("Struggling People's Organization", "Centre to centre-left", "Struggling_People's_Organization", L),
    15078: ("Fanmi Lavalas", "Centre to centre-left", "Fanmi_Lavalas", L),
    15079: ("Inite", "Centre-left", "Inite", L),
    18064: ("Progressive Constitutionalist Party", "Centre to centre-right, 1912–1913", "Progressive_Constitutionalist_Party_(Mexico)", R),  # named on the list of heads of state only
    27035: ("Liberal Party", "Centre to left-wing", "Great_Liberal_Party_of_Venezuela", L),
}
def url(i): return "https://en.wikipedia.org/wiki/" + quote(LEADERS[i][2], safe="_,()")
assert all(seed[i]["leaning"] == 10 and seed[i]["took"] >= "1870" for i in LEADERS)
pat = re.compile(r"(\bid:\s*(\d+),(?:(?!\bid:).)*?\n\t+leaning: leanings\.)\w+(,\n\t+leaningSource: )`\w+`(,\n\t+leaningSourceUrl:)\s*(?:null|source|`[^`]*`)(,\n)", re.S)
done = set()
def rep(m):
    if (i := int(m.group(2))) not in LEADERS: return m.group(0)
    done.add(i)
    return f"{m.group(1)}{LEADERS[i][3]}{m.group(3)}`wikipedia`{m.group(4)} `{url(i)}`{m.group(5)}"
for f in glob.glob(f"{repo}/prisma/seed/*.ts"):
    txt = open(f, encoding="utf-8").read()
    if (res := pat.sub(rep, txt)) != txt: open(f, "w", encoding="utf-8", newline="").write(res)
with open(f"{repo}/research/wikipedia-leaders.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f, lineterminator="\n")
    w.writerow(["country", "id", "name", "party_in_seed", "took_office", "left_office", "party_on_wikipedia", "wording", "new", "source_url"])
    for i, p in sorted(LEADERS.items()): l = seed[i]; w.writerow([l["country"], i, l["name"], l["party"], l["took"][:10], (l["left"] or "")[:10], p[0], p[1], p[3], url(i)])
print(len(done), "rated; not written:", set(LEADERS) - done)

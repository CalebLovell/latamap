"""Rate leaders no dataset covers from the "Political position" on the Wikipedia page of their party, and re-source ratings borrowed from the same party.
Usage: python -I wikipedia_parties.py <seed.json from dump.ts, after easy_gains.py> <repo root>
Rule: far-left to centre-left is LEFT, centre is CENTRIST, centre-right to far-right is RIGHT. A range goes to the side it leans to, and is CENTRIST
if it covers both sides. A position given for a period only counts for leaders who took office in it. "Big tent" or an ideology alone is no position.
Borrowed ratings (easy_gains.py, "same party") take the page's position too, unless the dataset they come from rates parties (Huber & Stephens, DPI).
Pages read December 2026.
"""
import csv, glob, json, re, sys
from urllib.parse import quote
seedp, repo = sys.argv[1:3]
seed = json.load(open(seedp, encoding="utf-8"))
L, C, R = "LEFT", "CENTRIST", "RIGHT"
# country, seed party names, wording on the page, page, rating, and for a dated position: took office from, before
PARTIES = [
    ('Nicaragua',['Conservative Party'],'Right-wing','Conservative_Party_(Nicaragua)',R),
    ('Nicaragua',['Liberal Party'],'Centre-left, 1893–1909','Liberal_Party_(Nicaragua)',L,'1893','1909-12-01'),
    ('Nicaragua',['Nationalist Liberal Party'],'Right-wing to far-right','Nationalist_Liberal_Party',R),
    ('Panama',['National Liberal Party'],'Centre','National_Liberal_Party_(Panama)',C),
    ('Panama',['National Revolutionary Party'],'Centre-right to right-wing','National_Revolutionary_Party_(Panama)',R),
    ('Panama',['National Patriotic Coalition'],'Centre-right to right-wing','National_Patriotic_Coalition',R),
    ('Dominican Republic',['Red Party'],'Centre-right to right-wing','Red_Party_(Dominican_Republic)',R),
    ('Dominican Republic',['Blue Party'],'Centre-left to centre-right (on the list of Dominican parties)','List_of_political_parties_in_the_Dominican_Republic',C),
    ('Honduras',['National Party of Honduras'],'Right-wing','National_Party_of_Honduras',R),
    ('Haiti',['Liberal Party'],'Centre-right','Liberal_Party_(Haiti)',R),
    ('Haiti',['Peasant Worker Movement'],'Left-wing','Movement_for_the_Organization_of_the_Country',L),
    ('Haiti',['Rally of Progressive National Democrats'],'Centre-right','Rally_of_Progressive_National_Democrats',R),
    ('El Salvador',['National Pro Patria Party','Armed Forces of El Salvador / National Pro-Patria Party'],'Far-right','National_Pro_Patria_Party',R),
    ('El Salvador',['Labor Party'],'Centre-left','Salvadoran_Laborist_Party',L),
    ('Guatemala',['Unionist Party'],'Centre-right','Unionist_Party_(Guatemala,_1920)',R),
    ('Guatemala',['Progressive Liberal Party'],'Far-right','Progressive_Liberal_Party_(Guatemala)',R),
    ('Guatemala',['National Liberation Movement'],'Far-right','National_Liberation_Movement_(Guatemala)',R),
    ('Ecuador',['Ecuadorian Radical Liberal Party'],'Centre-left','Ecuadorian_Radical_Liberal_Party',L),
    ('Ecuador',['Conservative Party'],'Right-wing','Conservative_Party_(Ecuador)',R),
    ('Ecuador',['Ecuadorian Socialist Party'],'Centre-left to left-wing','Ecuadorian_Socialist_Party',L),
    ('Ecuador',['Alfarista Radical Front'],'Centre to centre-right','Alfarista_Radical_Front',R),
    ('Peru',['Constitutional Party'],'Right-wing','Constitutional_Party_(Peru)',R),
    ('Peru',['Democratic Party of Peru'],'Centre-left','Democratic_Party_(Peru)',L),
    ('Peru',['Civilista Party'],'Centre-right (marked "citation needed")','Civilista_Party',R),
    ('Chile',['Liberal Party'],'Centre, 1891–1932','Liberal_Party_(Chile,_1849)',C,'1891','1932'),
    ('Chile',['Liberal Democratic Party'],'Centre','Liberal_Democratic_Party_(Chile,_1893)',C),
    ('Chile',['Radical Party'],'Centre-left','Radical_Party_(Chile)',L),
    ('Chile',['National Party'],'Centre-right','National_Party_(Chile,_1857–1933)',R),
    ('Cuba',['Liberal Party'],'Centre to centre-right','Liberal_Party_of_Cuba',R),
    ('Cuba',['National Conservative Party'],'Centre-right to right-wing','National_Conservative_Party_(Cuba)',R),
    ('Cuba',['Republican Party of Havana'],'Right-wing','Republican_Party_of_Havana',R),
    ('Cuba',['Authentic Party'],'Centre-left to left-wing','Partido_Auténtico',L),
    ('Cuba',['Progressive Action Party'],'Right-wing (on the list of Cuban parties)','List_of_political_parties_in_Cuba',R),
    ('Costa Rica',['National Republican Party'],'Left-wing, from 1940','National_Republican_Party_(Costa_Rica)',L,'1940','1953'),
    ('Costa Rica',['Peliquista Party'],'Right-wing','Peliquista_Party',R),
    ('Costa Rica',['National Union Party'],'Centre-right (all parties with this name)','National_Union_Party_(Costa_Rica)',R),
    ('Venezuela',['Venezuelan Democratic Party'],'Centre-right','Venezuelan_Democratic_Party',R),
    ('Venezuela',['Great Liberal Party of Venezuela'],'Centre to left-wing','Great_Liberal_Party_of_Venezuela',L),
    ('Bolivia',['Authentic Revolutionary Party'],'Centre-right','Authentic_Revolutionary_Party',R),
    ('Bolivia',['Republican Party'],'Centre to centre-left, 1920–1935','Republican_Party_(Bolivia)',L,'1920','1935'),
    ('Argentina',['Justicialist Party / Peronist'],'Centre-right in the 1990s, moving left after 2003','Justicialist_Party',R,'1989','2003'),
    ('Mexico',['Liberal Party'],'Centre-right, 1876–1884','Liberal_Party_(Mexico)',R,'1876','1884'),
    ('Brazil',['Social Democratic Party'],'Centre','Social_Democratic_Party_(Brazil,_1945–1965)',C),
    ('Paraguay',['Liberal Party'],'Centre','Liberal_Party_(Paraguay)',C),
    ('Paraguay',['Colorado Party'],'Right-wing','Colorado_Party_(Paraguay)',R)]
def position(l):
    return next((p for p in PARTIES if p[0] == l["country"] and l["party"] in p[1] and (len(p) < 6 or p[5] <= l["took"][:10] < p[6])), None)
borrowed = {int(r["id"]) for r in csv.DictReader(open(f"{repo}/research/easy-gains-leaning.csv", encoding="utf-8"))
    if r["basis"].startswith("same party") and r["source"] not in ("huberStephens", "dpi")}
NAMES = {2: L, 4: C, 6: R, 10: "UNRATED"}
new, log = {}, []
for l in seed:
    if l["took"] < "1870" or not (l["leaning"] == 10 or l["id"] in borrowed) or not (p := position(l)): continue
    url = "https://en.wikipedia.org/wiki/" + quote(p[3], safe="_,()")
    new[l["id"]] = (p[4], url)
    log.append([l["country"], l["id"], l["name"], l["party"], l["took"][:10], (l["left"] or "")[:10], NAMES[l["leaning"]], p[4], p[2], url])
pat = re.compile(r"(\bid:\s*(\d+),(?:(?!\bid:).)*?\n\t+leaning: leanings\.)\w+(,\n\t+leaningSource: )`\w+`(,\n\t+leaningSourceUrl:)\s*(?:null|source|`[^`]*`)(,\n)", re.S)
done = set()
def rep(m):
    if (i := int(m.group(2))) not in new: return m.group(0)
    done.add(i)
    return f"{m.group(1)}{new[i][0]}{m.group(3)}`wikipedia`{m.group(4)} `{new[i][1]}`{m.group(5)}"
for f in glob.glob(f"{repo}/prisma/seed/*.ts"):
    txt = open(f, encoding="utf-8").read()
    if (res := pat.sub(rep, txt)) != txt: open(f, "w", encoding="utf-8", newline="").write(res)
with open(f"{repo}/research/wikipedia-parties.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f, lineterminator="\n")
    w.writerow(["country", "id", "name", "party", "took_office", "left_office", "old", "new", "wording_on_page", "source_url"]); w.writerows(log)
print(len(log), "rated;", sum(r[6] == "UNRATED" for r in log), "were gray;", sum(r[6] not in ("UNRATED", r[7]) for r in log), "changed; not written:", set(new) - done)

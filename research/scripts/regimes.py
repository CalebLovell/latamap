"""Build prisma/seed/regimes.ts from OWID's Lexical Index of Electoral Democracy (LIED) CSV.
Usage: python -I regimes.py <political-regime-lexical.csv> <repo root>
CSV: https://ourworldindata.org/grapher/political-regime-lexical.csv?v=1&csvType=full&useColumnShortNames=true
"""
import csv, sys
src, repo = sys.argv[1], sys.argv[2]
COUNTRIES = {  # seed countryId -> (OWID entity, ISO3)
    1: ("United States", "USA"), 2: ("Mexico", "MEX"), 3: ("Guatemala", "GTM"), 5: ("El Salvador", "SLV"),
    6: ("Honduras", "HND"), 7: ("Nicaragua", "NIC"), 8: ("Costa Rica", "CRI"), 9: ("Panama", "PAN"),
    10: ("Colombia", "COL"), 11: ("Venezuela", "VEN"), 12: ("Ecuador", "ECU"), 16: ("Peru", "PER"),
    17: ("Bolivia", "BOL"), 18: ("Paraguay", "PRY"), 19: ("Brazil", "BRA"), 20: ("Argentina", "ARG"),
    21: ("Uruguay", "URY"), 22: ("Chile", "CHL"), 24: ("Cuba", "CUB"), 26: ("Haiti", "HTI"),
    27: ("Dominican Republic", "DOM"),
    23: ("United States", "USA"),  # Puerto Rico: LIED does not code it, so it takes the US rating
}
# First year to use. The US took Puerto Rico over on 18 October 1898 (the start date within 1898 is in regimeStartDates, src/data/types.ts).
START = {23: 1898}
# Panama was part of Colombia until November 1903, so it takes Colombia's rating up to 1902; LIED codes it from 1903.
BEFORE = {9: (("Colombia", "COL"), 1902)}
# Years LIED does not code because another country governed this one, which take that country's rating:
# Gabino Gainza ran all of Central America from Guatemala City (1821-22), and Buenos Aires governed Montevideo in 1814. From 1815 see OWN_READING.
GOVERNED_BY = {**{c: (("Guatemala", "GTM"), 1821, 1822) for c in (5, 6, 7, 8)}, 21: (("Argentina", "ARG"), 1814, 1814)}
# Years LIED does not code at all, so these are our reading of its criteria, not LIED's data; each links to the page it rests on.
# Central America, 1823-39: rival Liberal and Conservative factions contested indirect presidential elections in 1825, 1830 and 1833-35, so not
#   one-party. Not a democracy: Congress overruled the 1825 electoral vote, and the 1827-29 civil war removed the government by force. LIED gives the
#   same type to New Granada (1830-53) and to Honduras and Nicaragua right afterwards. 1823 (assembly with both factions, which named the
#   triumvirates) and Guatemala's 1839 (no federal election; LIED has the same type for 1840) extend it to the full terms.
# Gran Colombia, 1821-27: indirect elections under the 1821 constitution with several candidates, but Bolivar won 582 of 608 votes in 1825.
#   LIED has the same type for 1830. 1828-29: Bolivar dissolved Congress and declared himself dictator on 27 August 1828.
# Uruguay, 1815-24: Artigas named Otorgues and Barreiro, then Lecor ruled under Portuguese and Brazilian occupation; no source found mentions
#   an election for the executive. LIED has the same type for 1825-29.
# Not the United States before 1789: the map starts in 1789.
WIKI = "https://en.wikipedia.org/wiki/"
FEDERATION = WIKI + "Federal_Republic_of_Central_America"
OWN_READING = {
    3: [("MULTI_PARTY_AUTOCRACY", 1823, 1839, FEDERATION)],
    **{c: [("MULTI_PARTY_AUTOCRACY", 1823, 1837, FEDERATION)] for c in (5, 6, 7, 8)},
    **{c: [("MULTI_PARTY_AUTOCRACY", first, 1827, WIKI + "1825_Colombian_general_election"),
           ("NON_ELECTORAL_AUTOCRACY", 1828, 1829, WIKI + "Septembrine_Conspiracy")]
       for c, first in ((9, 1821), (10, 1821), (11, 1821), (12, 1822))},
    21: [("NON_ELECTORAL_AUTOCRACY", 1815, 1816, "https://es.wikipedia.org/wiki/Gobierno_de_Montevideo"),
         ("NON_ELECTORAL_AUTOCRACY", 1817, 1824, WIKI + "Carlos_Frederico_Lecor,_Viscount_of_Laguna")],
}
OWN_ROW = "\t{{ countryId: {}, regime: regimes.{}, startYear: {}, endYear: {}, source: `latamap`, sourceUrl: `{}` }},"
ROW = "\t{{ countryId: {}, regime: regimes.MULTI_PARTY_AUTOCRACY, startYear: 1824, endYear: {}, source: `latamap`, sourceUrl: `https://en.wikipedia.org/wiki/Federal_Republic_of_Central_America` }},"
ROW = "\t{{ countryId: {}, regime: regimes.{}, startYear: {}, endYear: {}, source: `lied`, sourceUrl: `https://ourworldindata.org/grapher/political-regime-lexical?country=~{}` }},"
CODE = {"Non-electoral autocracy": "NON_ELECTORAL_AUTOCRACY", "One-party autocracy": "ONE_PARTY_AUTOCRACY",
        "Multi-party autocracy, unelected executive": "MULTI_PARTY_AUTOCRACY_UNELECTED_EXECUTIVE",
        "Multi-party autocracy": "MULTI_PARTY_AUTOCRACY", "Exclusive democracy": "EXCLUSIVE_DEMOCRACY",
        "Male democracy": "MALE_DEMOCRACY", "Electoral democracy": "ELECTORAL_DEMOCRACY", "Full democracy": "FULL_DEMOCRACY"}
rows = list(csv.DictReader(open(src, encoding="utf-8")))
last_year = max(int(r["year"]) for r in rows)
out = []
for cid, (entity, iso) in COUNTRIES.items():
    rs = sorted((int(r["year"]), r["regime_lied"]) for r in rows if r["entity"] == entity and int(r["year"]) >= START.get(cid, 0))
    runs = []
    for y, v in rs:
        if runs and runs[-1][2] == v and runs[-1][1] == y - 1: runs[-1][1] = y
        else: runs.append([y, y, v])
    runs = [(*r, iso) for r in runs]
    if cid in BEFORE:
        (parent, parent_iso), last = BEFORE[cid]
        old = []
        for y, v in sorted((int(r["year"]), r["regime_lied"]) for r in rows if r["entity"] == parent and int(r["year"]) <= last):
            if old and old[-1][2] == v and old[-1][1] == y - 1: old[-1][1] = y
            else: old.append([y, y, v])
        runs = [(*r, parent_iso) for r in old] + runs
    if cid in GOVERNED_BY:
        (parent, parent_iso), first, last = GOVERNED_BY[cid]
        (v,) = {r["regime_lied"] for r in rows if r["entity"] == parent and first <= int(r["year"]) <= last}
        out.append(ROW.format(cid, CODE[v], first, last, parent_iso))
    out += [OWN_ROW.format(cid, *r) for r in OWN_READING.get(cid, [])]
    for a, b, v, iso in runs:
        end = "null" if b == last_year else str(b)
        out.append(ROW.format(cid, CODE[v], a, end, iso))
open(f"{repo}/prisma/seed/regimes.ts", "w", encoding="utf-8", newline="\n").write(
    "// Generated by research/scripts/regimes.py from the Lexical Index of Electoral Democracy (LIED, via Our World in Data); rows with source `latamap` are our own reading. Do not edit by hand.\n"
    "import type { RegimePeriodSeed } from \"../../src/data/types\";\nimport { regimes } from \"../../src/data/types\";\n\n"
    f"export const regimeDataYear = {last_year};\n\nexport const regimePeriods: RegimePeriodSeed[] = [\n" + "\n".join(out) + "\n];\n")
print(len(out), "periods; data through", last_year)

"""Correct names, dates, parties and labels found wrong in the December 2026 review of who ruled each country.

Run after every other rating script except colonies.py, from the repo root: python3 research/scripts/label_review.py

V-Dem decides who governed (its v2reginfo dates); a Wikipedia page is used where V-Dem has no data. Writes the changes
and the reason for each to research/label-review.csv. Safe to run again: it only writes the values below.
"""

import csv
import re
from pathlib import Path

EN = "https://en.wikipedia.org/wiki/"
ES = "https://es.wikipedia.org/wiki/"
SPAIN = {"party": "Kingdom of Spain", "leaning": "COLONIAL", "leaningSource": "none", "leaningSourceUrl": None, "rulerType": "spanishColony"}


def rating(leaning: str, url: str) -> dict:
    return {"leaning": leaning, "leaningSource": "wikipedia", "leaningSourceUrl": url}


CONSERVATIVE = "Conservative Party"
# id: (fields to set, reason)
CHANGES = {
    15081: ({"leaning": "UNRATED", "leaningSource": "none", "leaningSourceUrl": None},
            "The owner's decision: only his business background is documented, and the link was his predecessor's page"),
    # Colonial, monarchy or self-governed
    20000: ({"leftOffice": "28 November 1821"}, "Panama stayed Spanish until 28 November 1821; it never joined the 1810 republic"),
    20003: ({"tookOffice": "28 November 1821"}, "Panama joined Gran Colombia on 28 November 1821"),
    27000: ({"name": "Captaincy General of Venezuela", "tookOffice": "8 September 1777"},
            "V-Dem: Captaincy-General of Venezuela. Separated from New Granada on 8 September 1777"),
    27003: ({"name": "Captaincy General of Venezuela", **SPAIN, "leftOffice": "7 August 1813"},
            "V-Dem: Spanish reconquest, 1812-1813. Colombia's reconquest was already colonial"),
    27074: ({"name": "Second Republic of Venezuela - Simón Bolívar", "party": "Second Republic of Venezuela",
             **rating("CENTRIST", EN + "Sim%C3%B3n_Bol%C3%ADvar"), "rulerType": "military",
             "tookOffice": "7 August 1813", "leftOffice": "16 July 1814"},
            "V-Dem: Second Venezuelan republic, 1813-1814. Rated like Bolívar's other terms"),
    27075: ({"name": "Captaincy General of Venezuela", **SPAIN, "tookOffice": "16 July 1814", "leftOffice": "15 February 1819"},
            "V-Dem: Spanish reconquest, 1814-1819"),
    6000: ({"name": "Captaincy General of Chile"}, "V-Dem: Captaincy General of Chile"),
    6018: ({"rulerType": "spanishColony"}, "V-Dem: The Reconquista, 1814-1817. Spain governed Chile again"),
    6019: ({"rulerType": "spanishColony"}, "V-Dem: The Reconquista, 1814-1817. Spain governed Chile again"),
    25005: ({"rulerType": "foreignOccupation"}, "Governed Uruguay for Portugal, then Brazil. V-Dem starts in 1825, so this links to Wikipedia"),
    15005: ({"leftOffice": "10 March 1807"}, "Elected president after Dessalines, then left to rule only the north. V-Dem follows the southern republic from 1807"),
    15083: ({"name": "Alexandre Pétion", "party": "Independent", **rating("LEFT", EN + "Alexandre_P%C3%A9tion"),
             "tookOffice": "10 March 1807", "leftOffice": "29 March 1818"},
            "The owner's decision: follow V-Dem, which lists him as head of state in 1807-1817. "
            "Changed the order of his time: \"seized commercial plantations from the rich gentry\" and gave the land to his supporters and the peasantry"),
    15007: ({"tookOffice": "29 March 1818"}, "V-Dem: head of state from 1818. He succeeded Pétion in the south and took the north in 1820"),
    25019: ({"leftOffice": "16 February 1843"}, "The owner's decision: show whoever had more power. See Oribe"),
    25080: ({"name": "Manuel Oribe", "party": "National Party / White Party", **rating("RIGHT", EN + "Uruguayan_Civil_War"),
             "tookOffice": "16 February 1843", "leftOffice": "8 October 1851"},
            "The owner's decision. He besieged Montevideo and governed the rest of the country (es.wikipedia.org/wiki/Gobierno_del_Cerrito). "
            "V-Dem lists Suárez, who held only the city. Rated like his first term"),
    25020: ({"tookOffice": "8 October 1851"}, "His government held only Montevideo until the peace of 8 October 1851"),
    15041: ({"rulerType": "usOccupation", "leftOffice": "15 August 1934"}, "V-Dem: US occupation of Haiti until 15 August 1934"),
    15082: ({"name": "Sténio Vincent", "party": "Independent", **rating("RIGHT", EN + "St%C3%A9nio_Vincent"),
             "tookOffice": "15 August 1934", "leftOffice": "15 May 1941"}, "The rest of his term, after the occupation"),
    4000: ({"leftOffice": "16 December 1815"}, "Brazil stopped being a colony when it became a kingdom on 16 December 1815"),
    4045: ({"name": "João VI", "party": "Kingdom of Brazil", **rating("RIGHT", EN + "John_VI_of_Portugal"), "rulerType": "monarchy",
            "tookOffice": "16 December 1815", "leftOffice": "12 October 1822"},
           "The owner's decision. V-Dem: Kingdom of Brazil, 1815-1822. Rule: kings are right; his page notes \"his attachment to absolutism\""),
    18054: ({"leftOffice": "10 April 1864"}, "The owner's decision: show whoever had more power. See Maximilian"),
    18090: ({"name": "Maximilian I", "party": "Second Mexican Empire", **rating("CENTRIST", EN + "Maximilian_I_of_Mexico"), "rulerType": "monarchy",
             "tookOffice": "10 April 1864", "leftOffice": "19 June 1867"},
            "V-Dem: head of state in 1864-1866. French troops held the capital and the major cities. "
            "Mix: installed by Conservatives and France, but \"sought to implement liberal policies, losing him his domestic conservative backers\""),
    18091: ({"name": "Benito Juárez", "party": "Liberal Party", "leaning": "CENTRIST", "leaningSource": "brambor",
             "leaningSourceUrl": "https://heads-of-government.github.io", "tookOffice": "19 June 1867", "leftOffice": "18 July 1872"},
            "The rest of his presidency, after the empire fell. Same rating"),
    # Names and parties
    1000: ({"name": "Viceroyalty of the Río de la Plata"}, "The United Provinces only began in 1810"),
    15002: ({"name": "French Saint-Domingue", "party": "French Empire"}, "The label said 'Vacant Presidency', but Haiti was a French colony with no presidency"),
    26047: ({"name": "Captaincy General of Puerto Rico"}, "Names the colony, like the other entries, not the office"),
    18002: ({"party": "First Mexican Empire"}, "The second regency belonged to the first empire, not the second"),
    18003: ({"party": "First Mexican Empire"}, "Same wording as his entries in Central America"),
    9001: ({"name": "United States Occupation - John R. Brooke, Leonard Wood", "party": "United States Government"},
           "Brooke was the governor, not the party"),
    10075: ({"party": "United States Government"}, "Same wording as the occupation of Cuba"),
    10020: ({"party": "Royal Governor"}, "Spanish governor, worded like Chile's"),
    9008: ({"party": "Liberal Party", **rating("RIGHT", EN + "Liberal_Party_of_Cuba")}, "Elected as the leader of the Liberal Party"),
    # Same person or rule, different rating without a reason
    9003: (rating("CENTRIST", EN + "Second_Occupation_of_Cuba"), "Rule: US officials follow the president, Theodore Roosevelt, like Magoon"),
    15018: (rating("LEFT", "https://fr.wikipedia.org/wiki/Nissage_Saget"),
            "His own page calls this presidency progressive, and already rates his 1867 term"),
    19032: (rating("CENTRIST", EN + "Norberto_Ram%C3%ADrez"), "Same person and page as his term in El Salvador"),
    16016: ({"party": "Independent", **rating("CENTRIST", EN + "Jos%C3%A9_Mar%C3%ADa_Guerrero_de_Arcos")},
            "Same person as Nicaragua's centrist president of 1847-1849"),
    1026: ({"party": "Independent", **rating("CENTRIST", ES + "Vicente_L%C3%B3pez_y_Planes")},
           "Same person and page as his 1852 term. He replaced the Unitarian president"),
    27018: ({"party": CONSERVATIVE, **rating("RIGHT", EN + "Pedro_Gual_Escand%C3%B3n")}, "His own page: Conservative Centralist party"),
    27020: ({"party": CONSERVATIVE, **rating("RIGHT", EN + "Pedro_Gual_Escand%C3%B3n")}, "His own page: Conservative Centralist party"),
    27022: ({"party": CONSERVATIVE, **rating("RIGHT", EN + "Pedro_Gual_Escand%C3%B3n")}, "His own page: Conservative Centralist party"),
    27021: ({"party": CONSERVATIVE, **rating("RIGHT", ES + "Manuel_Felipe_de_Tovar")}, "His own page: member of the Conservative Party"),
}
# Nobody governed, so there is nobody to rate. These were the only entries with a leaning of their own, "None".
for leader in [1025, 10009, 25999]:
    CHANGES[leader] = ({"leaning": "UNRATED", "leaningSource": "none", "leaningSourceUrl": None}, "No leader to rate, so No Data like other unrated entries")
# The party line held the office ("Supreme Director", "President of the Superior Governing Junta"), not a party.
OFFICE_AS_PARTY = [*range(1001, 1024), *range(6001, 6018), *range(6020, 6023), *range(21002, 21010), 22038]
for leader in OFFICE_AS_PARTY:
    assert leader not in CHANGES, leader
    CHANGES[leader] = ({"party": "Independent"}, "The party line held the office, not a party. Worded like other leaders without one")
# The same, but with the name of the government or an event. "First Republic of New Granada" (7001) stays: the entry is
# the republic itself, so "Independent" would read as a comment on its independence.
GOVERNMENT_AS_PARTY = [18004, 12094, 12097, 12098, 16045, 27001, 27002, 27074, 11043, 11044, 22002, 3033, 4016, 4032, 25063]
for leader in GOVERNMENT_AS_PARTY:
    fields, reason = CHANGES.get(leader, ({}, ""))
    note = "The party line held a government or an event, not a party. Worded like other leaders without one"
    CHANGES[leader] = ({**fields, "party": "Independent"}, f"{reason}. {note}" if reason else note)
# new id: the entry it follows
ADDED = {27074: 27003, 27075: 27074, 15082: 15041, 4045: 4000, 18090: 18054, 18091: 18090, 15083: 15005, 25080: 25019}
# prisma/seed.ts deletes entries that are no longer in the seed files from the database.
REMOVED = {
    20001: "Panama was not part of this republic",
    20002: "Merged into the colonial entry, which now runs to 1821",
    15006: "Henry I, king of the north only. The owner's decision: follow V-Dem, which lists the southern republic's presidents",
}

FIELDS = ["name", "party", "leaning", "leaningSource", "leaningSourceUrl", "rulerType", "tookOffice", "leftOffice"]
ENTRY = r"\t\{\n\t\tid: %d,\n.*?\n\t\},\n"


def literal(field: str, value: str | None) -> str:
    if value is None:
        return "null"
    return f"leanings.{value}" if field == "leaning" else f"`{value}`"


def apply(entry: str, fields: dict) -> str:
    for field, value in fields.items():
        line = f"{field}: {literal(field, value)},"
        entry, count = re.subn(rf"\b{field}:\s*(?:`[^`]*`|null|source|leanings\.\w+),", lambda _: line, entry)
        if not count:
            assert field == "rulerType", field
            entry = re.sub(r"(\t+)(tookOffice:)", lambda m: f"{m[1]}{line}\n{m[1]}{m[2]}", entry)
    return entry


files = {p: p.read_text() for p in sorted(Path("prisma/seed").glob("*.ts"))}


def find(leader: int) -> tuple[Path, str] | None:
    # Puerto Rico's colonial entry is a constant of its own, with one tab less.
    pattern = re.compile(ENTRY % leader + "|" + r"\{\n\tid: %d,\n.*?\n\};\n" % leader, re.S)
    return next(((p, m[0]) for p, text in files.items() if (m := pattern.search(text))), None)


for leader, after in ADDED.items():
    if not find(leader):
        path, previous = find(after)
        entry = previous.replace(f"id: {after},", f"id: {leader},")
        if "rulerType" not in CHANGES[leader][0]:
            entry = re.sub(r"\t+rulerType:.*\n", "", entry)
        files[path] = files[path].replace(previous, previous + entry)
for leader, (fields, _) in CHANGES.items():
    path, entry = find(leader)
    files[path] = files[path].replace(entry, apply(entry, fields))
for leader in REMOVED:
    if found := find(leader):
        files[found[0]] = files[found[0]].replace(found[1], "")
for path, text in files.items():
    if text != path.read_text():
        path.write_text(text)

with open("research/label-review.csv", "w", newline="", encoding="utf-8") as f:
    table = csv.writer(f, lineterminator="\n")
    table.writerow(["id", "name", "changed", "reason"])
    for leader, (fields, reason) in CHANGES.items():
        name = re.search(r"\bname: `([^`]*)`", find(leader)[1])[1]
        changed = "added" if leader in ADDED else "; ".join(f"{k}: {fields[k]}" for k in FIELDS if k in fields)
        table.writerow([leader, name, changed, reason])
    for leader, reason in REMOVED.items():
        table.writerow([leader, "", "removed", reason])
print(f"{len(CHANGES)} entries set, {len(REMOVED)} removed")

// Dump seed leaders to JSON for the comparison scripts. Usage: npx tsx research/scripts/dump.ts <out.json>
import { writeFileSync } from "node:fs";
import { countries, leaders, parseSeedDate } from "../../prisma/seed/leaders";
const out = leaders.map((l) => ({ ...l, country: countries.find((c) => c.id === l.countryId)?.name, took: parseSeedDate(l.tookOffice).toISOString(), left: l.leftOffice ? parseSeedDate(l.leftOffice).toISOString() : null }));
writeFileSync(process.argv[2], JSON.stringify(out));
console.log(out.length);

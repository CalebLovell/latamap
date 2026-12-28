import { describe, expect, it } from "vitest";
import { countryNames } from "~/data/map";
import {
	getGovernment,
	getSource,
	governmentTypes,
	type LeaderSeed,
	leanings,
	regimes,
	rulerTypes,
	sources,
} from "~/data/types";
import { countries, leaders, parseSeedDate } from "../prisma/seed/leaders";
import { regimePeriods } from "../prisma/seed/regimes";

const describeLeader = (l: LeaderSeed) => `${l.id} ${l.name}`;

describe("seed data", () => {
	it("gives every leader a unique id", () => {
		const seen = new Set<number>();
		const duplicates = leaders.filter((l) => {
			const dup = seen.has(l.id);
			seen.add(l.id);
			return dup;
		});
		expect(duplicates.map(describeLeader)).toEqual([]);
	});

	it("only uses dates the seed can parse", () => {
		const invalid = leaders.filter(
			(l) =>
				Number.isNaN(parseSeedDate(l.tookOffice).getTime()) ||
				(l.leftOffice !== null &&
					Number.isNaN(parseSeedDate(l.leftOffice).getTime())),
		);
		expect(invalid.map(describeLeader)).toEqual([]);
	});

	it("never has a leader leave office before taking it", () => {
		const reversed = leaders.filter(
			(l) =>
				l.leftOffice !== null &&
				parseSeedDate(l.leftOffice) < parseSeedDate(l.tookOffice),
		);
		expect(reversed.map(describeLeader)).toEqual([]);
	});

	it("only uses known leanings", () => {
		const known = new Set<number>(Object.values(leanings));
		const unknown = leaders.filter((l) => !known.has(l.leaning));
		expect(unknown.map(describeLeader)).toEqual([]);
	});

	it("only uses the three-category leanings (plus non-ideological ones)", () => {
		const allowed = new Set<number>([
			leanings.LEFT,
			leanings.CENTRIST,
			leanings.RIGHT,
			leanings.UNRATED,
			leanings.COLONIAL,
		]);
		const bad = leaders.filter((l) => !allowed.has(l.leaning));
		expect(bad.map(describeLeader)).toEqual([]);
	});

	it("names a known source with a link for every rated leaning", () => {
		const bad = leaders.filter(
			(l) =>
				l.leaning !== leanings.UNRATED &&
				l.leaning !== leanings.COLONIAL &&
				(!(l.leaningSource in sources) ||
					l.leaningSource === "none" ||
					!l.leaningSourceUrl?.startsWith("https://")),
		);
		expect(bad.map(describeLeader)).toEqual([]);
	});

	it("marks every colony without a named ruler as colonial, and nothing else", () => {
		const colonial = leaders.filter((l) => l.leaning === leanings.COLONIAL);
		expect(colonial).toHaveLength(27);
		expect(
			colonial
				.filter((l) => !l.rulerType?.endsWith("Colony"))
				.map(describeLeader),
		).toEqual([]);
		expect(
			leaders
				.filter(
					(l) =>
						l.party === "Kingdom of Spain" && l.leaning !== leanings.COLONIAL,
				)
				.map(describeLeader),
		).toEqual([]);
	});

	it("gives colonies and unrated leaders no leaning source", () => {
		const bad = leaders.filter(
			(l) =>
				(l.leaning === leanings.UNRATED || l.leaning === leanings.COLONIAL) &&
				(l.leaningSource !== "none" || l.leaningSourceUrl !== null),
		);
		expect(bad.map(describeLeader)).toEqual([]);
	});

	it("only rates leaders as left, center or right from a published source", () => {
		const leftRight = new Set<number>([
			leanings.LEFT,
			leanings.CENTRIST,
			leanings.RIGHT,
		]);
		const bad = leaders.filter(
			(l) => leftRight.has(l.leaning) && l.leaningSource === "latamap",
		);
		expect(bad.map(describeLeader)).toEqual([]);
	});

	it("only uses known ruler types, and one for every Spanish colony", () => {
		const bad = leaders.filter(
			(l) =>
				(l.rulerType !== undefined && !rulerTypes.includes(l.rulerType)) ||
				(l.party === "Kingdom of Spain" && l.rulerType !== "spanishColony"),
		);
		expect(bad.map(describeLeader)).toEqual([]);
	});

	it("has no blank or untrimmed names and parties", () => {
		const bad = leaders.filter(
			(l) =>
				!l.name.trim() ||
				!l.party.trim() ||
				l.name !== l.name.trim() ||
				l.party !== l.party.trim(),
		);
		expect(bad.map(describeLeader)).toEqual([]);
	});

	it("never gives an office as a leader's party", () => {
		const office =
			/^(interim |junta )?(president|consul|governor|supreme|general commander|triumvirate|(first|second) triumvirate)/i;
		const bad = leaders.filter((l) => office.test(l.party));
		expect(bad.map(describeLeader)).toEqual([]);
	});

	it("only seeds leaders for known countries", () => {
		const ids = new Set(countries.map((c) => c.id));
		const orphans = leaders.filter((l) => !ids.has(l.countryId));
		expect(orphans.map(describeLeader)).toEqual([]);
	});

	it("names every country with leaders the way the map does", () => {
		const seeded = new Set(leaders.map((l) => l.countryId));
		const unmatched = countries.filter(
			(c) => seeded.has(c.id) && !countryNames.has(c.name),
		);
		expect(unmatched.map((c) => c.name)).toEqual([]);
	});

	describe.each(
		countries
			.map((country) => ({
				country: country.name,
				terms: leaders
					.filter((l) => l.countryId === country.id)
					.sort(
						(a, b) =>
							+parseSeedDate(a.tookOffice) - +parseSeedDate(b.tookOffice),
					),
			}))
			.filter(({ terms }) => terms.length > 0),
	)("$country", ({ terms }) => {
		it("has exactly one current leader, and it is the latest", () => {
			const current = terms.filter((l) => l.leftOffice === null);
			expect(current.map(describeLeader)).toEqual([
				describeLeader(terms[terms.length - 1]),
			]);
		});

		it("has no gaps or overlaps between consecutive leaders", () => {
			const problems: string[] = [];
			for (let i = 0; i < terms.length - 1; i++) {
				const prev = terms[i];
				const next = terms[i + 1];
				if (prev.leftOffice === null) continue;
				const left = +parseSeedDate(prev.leftOffice);
				const took = +parseSeedDate(next.tookOffice);
				if (left < took)
					problems.push(
						`gap: ${describeLeader(prev)} left ${prev.leftOffice}, ${describeLeader(next)} took ${next.tookOffice}`,
					);
				if (left > took)
					problems.push(
						`overlap: ${describeLeader(prev)} left ${prev.leftOffice}, ${describeLeader(next)} took ${next.tookOffice}`,
					);
			}
			expect(problems).toEqual([]);
		});
	});

	describe("regime periods", () => {
		it("only uses known regimes, sources and countries", () => {
			const known = new Set<number>(Object.values(regimes));
			const ids = new Set(countries.map((c) => c.id));
			const bad = regimePeriods.filter(
				(p) =>
					!known.has(p.regime) ||
					!(p.source in sources) ||
					!ids.has(p.countryId),
			);
			expect(bad).toEqual([]);
		});

		it("gives Puerto Rico the US government type from the year the US took over", () => {
			const runs = (countryId: number) =>
				regimePeriods
					.filter((p) => p.countryId === countryId)
					.map(({ regime, startYear, endYear, sourceUrl }) => ({
						regime,
						startYear: Math.max(startYear, 1898),
						endYear,
						sourceUrl,
					}));
			expect(runs(23)).toEqual(runs(1));
			expect(
				regimePeriods.some((p) => p.countryId === 23 && p.startYear < 1898),
			).toBe(false);
		});

		it("gives Panama Colombia's government type while it was part of Colombia", () => {
			const runs = (countryId: number) =>
				regimePeriods
					.filter((p) => p.countryId === countryId && p.startYear <= 1902)
					.map(({ regime, startYear, endYear, sourceUrl }) => ({
						regime,
						startYear,
						endYear: Math.min(endYear ?? 1902, 1902),
						sourceUrl,
					}));
			expect(runs(9)).toEqual(runs(10));
			expect(runs(9).length).toBeGreaterThan(0);
		});

		it("gives places governed from another country that country's government type", () => {
			const type = (countryId: number, year: number) =>
				regimePeriods
					.filter(
						(p) =>
							p.countryId === countryId &&
							p.startYear <= year &&
							year <= (p.endYear ?? year),
					)
					.map(({ regime, sourceUrl }) => ({ regime, sourceUrl }));
			for (const id of [5, 6, 7, 8]) {
				expect(type(id, 1821)).toEqual(type(3, 1821));
				expect(type(id, 1822)).toEqual(type(3, 1822));
			}
			expect(type(21, 1814)).toEqual(type(20, 1814));
		});

		it("links our own readings to a page, and credits everything else to LIED", () => {
			const own = regimePeriods.filter((p) => p.source !== "lied");
			expect(
				[...new Set(own.map((p) => p.countryId))].sort((a, b) => a - b),
			).toEqual([3, 5, 6, 7, 8, 9, 10, 11, 12, 21]);
			for (const p of own) {
				expect(p.source).toBe("latamap");
				expect(p.sourceUrl).toMatch(
					/^https:\/\/(en|es)\.wikipedia\.org\/wiki\//,
				);
				expect(p.endYear).toBeLessThan(1840);
			}
		});

		it("gives every leader a government type for the whole term, unless a colony, monarchy or military label covers it", () => {
			const gaps = leaders
				.filter((l) => !l.rulerType)
				.flatMap((l) => {
					// The map starts in 1789.
					const first = Math.max(
						1789,
						parseSeedDate(l.tookOffice).getUTCFullYear(),
					);
					const last = l.leftOffice
						? parseSeedDate(l.leftOffice).getUTCFullYear()
						: first;
					return Array.from({ length: last - first + 1 }, (_, i) => first + i)
						.filter(
							(y) =>
								!regimePeriods.some(
									(p) =>
										p.countryId === l.countryId &&
										p.startYear <= y &&
										(p.endYear === null || y <= p.endYear),
								),
						)
						.map((y) => `${l.name} ${y}`);
				});
			expect(gaps).toEqual([]);
		});

		it("shows every country as exactly one type in the key, with a link, on every year of the map", () => {
			const names = new Map(countries.map((c) => [c.id, c.name]));
			const periods = regimePeriods.map((p) => ({
				...p,
				Country: { name: names.get(p.countryId) ?? "" },
			}));
			const problems: string[] = [];
			for (const l of leaders) {
				const leader = {
					...l,
					rulerType: l.rulerType ?? null,
					tookOffice: parseSeedDate(l.tookOffice),
					leftOffice: l.leftOffice ? parseSeedDate(l.leftOffice) : null,
					Country: { name: names.get(l.countryId) ?? "" },
				};
				const first = Math.max(1789, leader.tookOffice.getUTCFullYear());
				const last = (leader.leftOffice ?? new Date()).getUTCFullYear();
				for (let year = first; year <= last; year++) {
					const { type, label, source } = getGovernment(
						periods,
						leader.Country.name,
						new Date(year, 5, 1),
						leader,
					);
					const link = source && (source.url ?? getSource(source.source).url);
					const matches =
						type &&
						label === governmentTypes[type].label &&
						link?.startsWith("https://");
					if (!matches)
						problems.push(`${describeLeader(l)} ${year}: ${type} / ${label}`);
				}
			}
			expect(problems).toEqual([]);
		});

		it("never overlaps within a country (gaps are years LIED does not code)", () => {
			const problems: string[] = [];
			for (const id of new Set(regimePeriods.map((p) => p.countryId))) {
				const runs = regimePeriods
					.filter((p) => p.countryId === id)
					.sort((a, b) => a.startYear - b.startYear);
				runs.forEach((p, i) => {
					if (p.endYear !== null && p.endYear < p.startYear)
						problems.push(`${id}: ${p.startYear}-${p.endYear} reversed`);
					const next = runs[i + 1];
					if (next && (p.endYear === null || p.endYear >= next.startYear))
						problems.push(`${id}: ${p.endYear} -> ${next.startYear}`);
					if (!next && p.endYear !== null)
						problems.push(`${id}: last period ends ${p.endYear}`);
				});
			}
			expect(problems).toEqual([]);
		});
	});
});

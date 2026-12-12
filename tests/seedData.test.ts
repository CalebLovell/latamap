import { describe, expect, it } from "vitest";
import { countryNames } from "~/data/map";
import { type LeaderSeed, leanings } from "~/data/types";
import { countries, leaders, parseSeedDate } from "../prisma/seed/leaders";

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
						(a, b) => +parseSeedDate(a.tookOffice) - +parseSeedDate(b.tookOffice),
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
});

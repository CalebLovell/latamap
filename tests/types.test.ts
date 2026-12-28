import { describe, expect, it } from "vitest";
import {
	getGovernment,
	getLeadersByDate,
	getLeaningColors,
	getRegimeByDate,
	governmentTypes,
	leaningLabels,
	leanings,
	regimes,
	regimeTypes,
} from "~/data/types";
import { createMockLeader } from "./factories";

describe("getLeadersByDate", () => {
	it("returns leaders in office on the given date", () => {
		const leader = createMockLeader({
			tookOffice: new Date(2000, 0, 1),
			leftOffice: new Date(2004, 0, 1),
		});
		const result = getLeadersByDate([leader], new Date(2002, 5, 15));
		expect(result).toHaveLength(1);
		expect(result[0].name).toBe(leader.name);
	});

	it("excludes leaders who left office before the date", () => {
		const leader = createMockLeader({
			tookOffice: new Date(2000, 0, 1),
			leftOffice: new Date(2004, 0, 1),
		});
		const result = getLeadersByDate([leader], new Date(2005, 0, 1));
		expect(result).toHaveLength(0);
	});

	it("excludes leaders who took office after the date", () => {
		const leader = createMockLeader({
			tookOffice: new Date(2010, 0, 1),
			leftOffice: new Date(2014, 0, 1),
		});
		const result = getLeadersByDate([leader], new Date(2005, 0, 1));
		expect(result).toHaveLength(0);
	});

	it("includes leaders with null leftOffice (still in office)", () => {
		const leader = createMockLeader({
			tookOffice: new Date(2020, 0, 1),
			leftOffice: null,
		});
		const result = getLeadersByDate([leader], new Date());
		expect(result).toHaveLength(1);
	});

	it("includes leader on exact tookOffice date", () => {
		const leader = createMockLeader({
			tookOffice: new Date(2000, 0, 1),
			leftOffice: new Date(2004, 0, 1),
		});
		const result = getLeadersByDate([leader], new Date(2000, 0, 1));
		expect(result).toHaveLength(1);
	});

	it("includes leader on exact leftOffice date", () => {
		const leader = createMockLeader({
			tookOffice: new Date(2000, 0, 1),
			leftOffice: new Date(2004, 0, 1),
		});
		const result = getLeadersByDate([leader], new Date(2004, 0, 1));
		expect(result).toHaveLength(1);
	});

	it("reads leader dates by their UTC day, whatever the viewer's time zone", () => {
		const originalTz = process.env.TZ;
		process.env.TZ = "America/Los_Angeles";
		try {
			// Stored as a seed run in Chicago did: local midnight there, 06:00 UTC.
			const leader = createMockLeader({
				tookOffice: new Date("2000-01-20T06:00:00Z"),
				leftOffice: new Date("2004-01-20T06:00:00Z"),
			});
			expect(getLeadersByDate([leader], new Date(2000, 0, 19))).toHaveLength(0);
			expect(getLeadersByDate([leader], new Date(2000, 0, 20))).toHaveLength(1);
			expect(getLeadersByDate([leader], new Date(2004, 0, 20))).toHaveLength(1);
			expect(getLeadersByDate([leader], new Date(2004, 0, 21))).toHaveLength(0);
		} finally {
			if (originalTz === undefined) delete process.env.TZ;
			else process.env.TZ = originalTz;
		}
	});

	it("returns empty array when no leaders match", () => {
		const result = getLeadersByDate([], new Date(2000, 0, 1));
		expect(result).toEqual([]);
	});
});

describe("getLeadersByDate before datasets start", () => {
	it("shows a rating for the whole term of a leader in office in 1870", () => {
		const leader = createMockLeader({
			leaning: leanings.RIGHT,
			leaningSource: "brambor",
			tookOffice: new Date("1868-01-01T00:00:00.000Z"),
			leftOffice: new Date("1872-01-01T00:00:00.000Z"),
		});
		const [before] = getLeadersByDate([leader], new Date(1869, 0, 1));
		expect(before).toEqual(leader);
	});
});

describe("getLeaningColors", () => {
	it("returns global colors for default scheme", () => {
		const colors = getLeaningColors("default");
		expect(colors[1]).toBe("rgb(157,0,0)"); // FAR_LEFT
		expect(colors[6]).toBe("rgb(28,133,196)"); // RIGHT
	});

	it("returns inverted colors for inverted scheme", () => {
		const colors = getLeaningColors("inverted");
		expect(colors[7]).toBe("rgb(157,0,0)"); // FAR_RIGHT gets far-left color
		expect(colors[1]).toBe("rgb(0,96,147)"); // FAR_LEFT gets far-right color
	});

	it("both schemes have entries for every leaning", () => {
		const defaultColors = getLeaningColors("default");
		const invertedColors = getLeaningColors("inverted");
		for (const i of Object.values(leanings)) {
			expect(defaultColors[i as keyof typeof defaultColors]).toBeDefined();
			expect(invertedColors[i as keyof typeof invertedColors]).toBeDefined();
		}
	});
});

describe("constants", () => {
	it("leanings has expected keys", () => {
		expect(leanings.FAR_LEFT).toBe(1);
		expect(leanings.FAR_RIGHT).toBe(7);
		expect(leanings.UNRATED).toBe(10);
	});

	it("leaningLabels has a label for every leaning value", () => {
		for (const value of Object.values(leanings)) {
			expect(leaningLabels[value as keyof typeof leaningLabels]).toBeDefined();
		}
	});
});

describe("getGovernment", () => {
	const period = (regime: number) => ({
		regime,
		startYear: 1789,
		endYear: 1898,
		source: "lied",
		sourceUrl: null,
		Country: { name: "Cuba" },
	});
	const government = (regime: number | undefined, rulerType: string | null) =>
		getGovernment(
			regime === undefined ? [] : [period(regime)],
			"Cuba",
			new Date(1850, 5, 1),
			createMockLeader({ rulerType }),
		);

	it("shows a colony or occupation as foreign rule, whatever LIED says", () => {
		for (const regime of [
			undefined,
			regimes.NON_ELECTORAL_AUTOCRACY,
			regimes.MALE_DEMOCRACY,
		]) {
			expect(government(regime, "spanishColony")).toMatchObject({
				type: "foreignRule",
				label: "Foreign Rule",
			});
			expect(government(regime, "usOccupation")).toMatchObject({
				type: "foreignRule",
				label: "Foreign Rule",
			});
		}
	});

	it("shows a colony without a named ruler as foreign rule too", () => {
		const leader = createMockLeader({
			rulerType: "spanishColony",
			leaning: leanings.COLONIAL,
		});
		expect(
			getGovernment([], "Cuba", new Date(1850, 5, 1), leader),
		).toMatchObject({
			type: "foreignRule",
			label: "Foreign Rule",
		});
	});

	it("uses the key's words, also for military rulers and kings", () => {
		expect(government(regimes.ONE_PARTY_AUTOCRACY, null).label).toBe(
			"Closed Autocracy",
		);
		expect(government(regimes.MULTI_PARTY_AUTOCRACY, "military").label).toBe(
			"Autocracy",
		);
		expect(government(regimes.NON_ELECTORAL_AUTOCRACY, "monarchy").label).toBe(
			"Closed Autocracy",
		);
		expect(government(regimes.FULL_DEMOCRACY, null).label).toBe("Democracy");
	});

	it("shows No Data with neither", () => {
		expect(government(undefined, null)).toMatchObject({
			type: undefined,
			label: "No Data",
		});
	});
});

describe("getRegimeByDate", () => {
	const period = (
		regime: number,
		startYear: number,
		endYear: number | null,
	) => ({
		regime,
		startYear,
		endYear,
		source: "lied",
		sourceUrl: null,
		Country: { name: "Venezuela" },
	});
	const periods = [period(2, 1959, 2001), period(1, 2002, null)];

	it("finds the period containing the date's year", () => {
		expect(
			getRegimeByDate(periods, "Venezuela", new Date(2001, 11, 31))?.regime,
		).toBe(2);
		expect(
			getRegimeByDate(periods, "Venezuela", new Date(2002, 0, 1))?.regime,
		).toBe(1);
	});

	it("treats a null end year as still current", () => {
		expect(
			getRegimeByDate(periods, "Venezuela", new Date(2026, 5, 1))?.regime,
		).toBe(1);
	});

	describe("in a year the rating changed", () => {
		const chile = [
			period(7, 1970, 1972),
			period(0, 1973, 1988),
			period(6, 1989, 1989),
			period(7, 1990, null),
		];
		const regimeOf = (
			year: number,
			took: number,
			left: number,
			rulerType: string | null = null,
		) =>
			getRegimeByDate(
				chile,
				"Venezuela",
				new Date(year, 1, 1),
				createMockLeader({
					rulerType,
					tookOffice: new Date(Date.UTC(took, 0, 15)),
					leftOffice: new Date(Date.UTC(left, 5, 15)),
				}),
			)?.regime;

		it("keeps the earlier rating for a leader who left that year", () => {
			expect(regimeOf(1973, 1970, 1973)).toBe(7);
		});

		it("gives the new rating to the leader in office at the end of the year", () => {
			expect(regimeOf(1973, 1973, 1980)).toBe(0);
		});

		it("does not call a military ruler a democrat before the handover", () => {
			expect(regimeOf(1989, 1973, 1990, "military")).toBe(0);
			expect(regimeOf(1990, 1973, 1990, "military")).toBe(0);
		});

		it("does not call an interim leader a democrat before the first elected one", () => {
			expect(regimeOf(1989, 1989, 1989)).toBe(0);
		});
	});

	it("leaves only democracies without a pattern", () => {
		for (const regime of Object.values(regimes)) {
			const type = regimeTypes[regime];
			expect(type === "democracy").toBe(regime >= regimes.EXCLUSIVE_DEMOCRACY);
			expect(governmentTypes[type].pattern === null).toBe(type === "democracy");
		}
		expect(governmentTypes.foreignRule.pattern).not.toBeNull();
	});

	it("returns undefined outside coverage or for other countries", () => {
		expect(
			getRegimeByDate(periods, "Venezuela", new Date(1900, 0, 1)),
		).toBeUndefined();
		expect(
			getRegimeByDate(periods, "Chile", new Date(2010, 0, 1)),
		).toBeUndefined();
	});
});

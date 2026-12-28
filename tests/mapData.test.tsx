import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
	countries,
	parseSeedDate,
	leaders as seedLeaders,
} from "../prisma/seed/leaders";
import { regimePeriods as seedPeriods } from "../prisma/seed/regimes";

// The real seed data, in the shape the site loads it from the database.
const names = new Map(countries.map((c) => [c.id, c.name]));
const leaders = seedLeaders.map((l) => ({
	...l,
	rulerType: l.rulerType ?? null,
	tookOffice: parseSeedDate(l.tookOffice),
	leftOffice: l.leftOffice ? parseSeedDate(l.leftOffice) : null,
	Country: { name: names.get(l.countryId) ?? "" },
}));
const regimePeriods = seedPeriods.map((p) => ({
	...p,
	Country: { name: names.get(p.countryId) ?? "" },
}));

const search = {
	key: true,
	panel: true,
	scheme: "default" as const,
	date: "2000-01-01",
	country: "Brazil",
};

vi.mock("@tanstack/react-router", async (importOriginal) => ({
	...(await importOriginal<typeof import("@tanstack/react-router")>()),
	getRouteApi: () => ({
		useSearch: () => search,
		useLoaderData: () => ({ leaders, regimePeriods }),
	}),
	useNavigate: () => vi.fn(),
}));

import { DataPanel } from "~/components/DataPanel";
import { Key } from "~/components/Key";
import { Latamap } from "~/components/Latamap";
import { countryNames } from "~/data/map";
import {
	getForeignRuleSource,
	getGovernment,
	getLeadersByDate,
	governmentTypes,
	leaningLabels,
	leanings,
} from "~/data/types";
import { formatDateParam, parseDateParam } from "~/utils/date";

afterEach(cleanup);

/** On the map, but left out on purpose. */
const ignored = [
	"Belize",
	"Guyana",
	"Suriname",
	"French Guiana",
	"Trinidad and Tobago",
	"Jamaica",
];
const covered = [...countryNames]
	.filter((name) => !ignored.includes(name))
	.sort();

const describeLeader = (l: (typeof leaders)[number]) =>
	`${l.id} ${l.name} (${l.Country.name}, ${formatDateParam(l.tookOffice)})`;

const groupLeaders = (
	list: typeof leaders,
	key: (l: (typeof leaders)[number]) => string,
) => {
	const groups = new Map<string, typeof leaders>();
	for (const l of list) groups.set(key(l), [...(groups.get(key(l)) ?? []), l]);
	return groups;
};
const byCountry = groupLeaders(leaders, (l) => l.Country.name);

/** Who the map shows on a date. On a handover day two leaders match and the site shows the first. */
const shownOn = (country: string, date: string) => {
	const day = parseDateParam(date);
	const [leader] = getLeadersByDate(
		byCountry.get(country) ?? [],
		day,
	) as typeof leaders;
	return {
		leader,
		leaning:
			leader && leaningLabels[leader.leaning as keyof typeof leaningLabels],
		government: getGovernment(regimePeriods, country, day, leader),
	};
};

describe("the data is all there", () => {
	it("covers every country on the map except the ones left out on purpose", () => {
		expect([...new Set(leaders.map((l) => l.Country.name))].sort()).toEqual(
			covered,
		);
		expect(
			[...new Set(regimePeriods.map((p) => p.Country.name))].sort(),
		).toEqual(covered);
	});

	// Raise these when adding leaders. They catch a file or a block of leaders going missing.
	it.each([
		["Argentina", 101],
		["Bolivia", 100],
		["Brazil", 46],
		["Chile", 97],
		["Colombia", 71],
		["Costa Rica", 74],
		["Cuba", 31],
		["Dominican Republic", 97],
		["Ecuador", 95],
		["El Salvador", 114],
		["Guatemala", 66],
		["Haiti", 83],
		["Honduras", 89],
		["Mexico", 92],
		["Nicaragua", 87],
		["Panama", 84],
		["Paraguay", 68],
		["Peru", 88],
		["Puerto Rico", 24],
		["United States of America", 48],
		["Uruguay", 81],
		["Venezuela", 76],
	])("has at least all known leaders of %s", (country, count) => {
		expect(
			leaders.filter((l) => l.Country.name === country).length,
		).toBeGreaterThanOrEqual(count);
	});

	it("shows a leader and a government type for every country, twice a year since 1789", () => {
		const missing: string[] = [];
		for (const country of covered) {
			const own = byCountry.get(country) ?? [];
			const periods = regimePeriods.filter((p) => p.Country.name === country);
			for (
				let day = new Date(1789, 0, 1);
				day <= new Date();
				day = new Date(day.getFullYear(), day.getMonth() + 6, 1)
			) {
				const [leader] = getLeadersByDate(own, day);
				if (!leader || !getGovernment(periods, country, day, leader).type)
					missing.push(`${country} ${formatDateParam(day)}`);
			}
		}
		expect(missing).toEqual([]);
	});

	it("gives every leader without a leaning no source, and every other one a working kind of link", () => {
		const bad = leaders.filter((l) => {
			if (l.leaning === leanings.UNRATED) return l.leaningSourceUrl !== null;
			if (l.leaning === leanings.COLONIAL) return !getForeignRuleSource(l);
			return !URL.canParse(l.leaningSourceUrl ?? "");
		});
		expect(bad.map(describeLeader)).toEqual([]);
	});
});

describe("who governed", () => {
	const closed = "Closed Autocracy";
	it.each([
		// Colonies, up to the day they ended
		["Mexico", "1800-01-01", "Colonial", "Foreign Rule"],
		["Panama", "1812-01-01", "Colonial", "Foreign Rule"],
		["Panama", "1821-11-27", "Colonial", "Foreign Rule"],
		["Panama", "1821-11-29", "Center", "Autocracy"],
		["Colombia", "1812-01-01", "Left", closed],
		["Colombia", "1817-01-01", "Colonial", "Foreign Rule"],
		["Venezuela", "1800-01-01", "Colonial", "Foreign Rule"],
		["Venezuela", "1813-01-01", "Colonial", "Foreign Rule"],
		["Venezuela", "1814-01-01", "Center", closed],
		["Venezuela", "1816-01-01", "Colonial", "Foreign Rule"],
		["Chile", "1800-01-01", "Colonial", "Foreign Rule"],
		["Brazil", "1800-01-01", "Colonial", "Foreign Rule"],
		["Cuba", "1898-12-31", "Colonial", "Foreign Rule"],
		["Puerto Rico", "1898-10-17", "Colonial", "Foreign Rule"],
		["Haiti", "1790-01-01", "Colonial", "Foreign Rule"],
		["Haiti", "1803-01-01", "Colonial", "Foreign Rule"],
		["Dominican Republic", "1790-01-01", "Colonial", "Foreign Rule"],
		["Dominican Republic", "1805-01-01", "Colonial", "Foreign Rule"],
		["Dominican Republic", "1815-01-01", "Colonial", "Foreign Rule"],
		// Colonies with a named governor keep his leaning
		["Chile", "1815-06-01", "Right", "Foreign Rule"],
		["Chile", "1816-06-01", "Right", "Foreign Rule"],
		["Dominican Republic", "1861-06-01", "Right", "Foreign Rule"],
		["Dominican Republic", "1863-01-01", "Right", "Foreign Rule"],
		["Haiti", "1800-01-01", "Center", "Foreign Rule"],
		// Monarchies
		["Mexico", "1822-08-01", "Right", closed],
		["Guatemala", "1822-08-01", "Right", closed],
		["Brazil", "1815-12-15", "Colonial", "Foreign Rule"],
		["Brazil", "1815-12-17", "Right", closed],
		["Brazil", "1822-10-11", "Right", closed],
		["Mexico", "1864-04-09", "Center", closed],
		["Mexico", "1864-04-11", "Center", closed],
		["Mexico", "1867-06-18", "Center", closed],
		["Mexico", "1867-06-20", "Center", "Autocracy"],
		["Brazil", "1825-01-01", "Center", "Autocracy"],
		["Brazil", "1860-01-01", "Center", "Autocracy"],
		["Haiti", "1805-01-01", "Left", closed],
		["Haiti", "1855-01-01", "Right", closed],
		// Ruled by another country
		["Uruguay", "1820-01-01", "Right", "Foreign Rule"],
		["Dominican Republic", "1830-01-01", "Center", "Foreign Rule"],
		["Peru", "1882-06-01", "Right", "Foreign Rule"],
		["Paraguay", "1872-06-01", "Left", "Foreign Rule"],
		["Cuba", "1900-01-01", "Right", "Foreign Rule"],
		["Cuba", "1906-10-01", "Center", "Foreign Rule"],
		["Nicaragua", "1920-01-01", "Right", "Foreign Rule"],
		["Dominican Republic", "1920-01-01", "Center", "Foreign Rule"],
		["Haiti", "1934-08-14", "Right", "Foreign Rule"],
		// Self-governed
		["Haiti", "1934-08-16", "Right", "Autocracy"],
		["Puerto Rico", "1898-10-19", "Right", "Democracy"],
		["Paraguay", "1850-01-01", "Left", closed],
		["Paraguay", "1865-01-01", "Right", closed],
		["United States of America", "2000-01-01", "Center", "Democracy"],
	])("%s on %s: %s, %s", (country, date, leaning, government) => {
		const shown = shownOn(country, date);
		expect([shown.leaning, shown.government.label]).toEqual([
			leaning,
			government,
		]);
	});

	it("shows the current leader of Haiti as No Data", () => {
		const current = leaders.find((l) => l.id === 15081);
		expect(current?.leaning).toBe(leanings.UNRATED);
	});

	it.each([
		["Mexico", "1864-01-01", "Benito Juárez", "Center", closed],
		["Mexico", "1866-01-01", "Maximilian I", "Center", closed],
		["Mexico", "1868-01-01", "Benito Juárez", "Center", "Autocracy"],
		["Uruguay", "1843-02-15", "Fructuoso Rivera", "Left", "Autocracy"],
		["Uruguay", "1843-02-17", "Manuel Oribe", "Right", "Autocracy"],
		["Uruguay", "1851-10-07", "Manuel Oribe", "Right", closed],
		["Uruguay", "1851-10-09", "Joaquín Suárez", "Left", closed],
		["Haiti", "1807-03-09", "Henri Christophe", "Right", closed],
		["Haiti", "1807-03-11", "Alexandre Pétion", "Left", closed],
		["Haiti", "1815-01-01", "Alexandre Pétion", "Left", closed],
		["Haiti", "1819-01-01", "Jean-Pierre Boyer", "Center", closed],
		["Haiti", "1830-01-01", "Jean-Pierre Boyer", "Center", closed],
	])(
		"shows who held power when a country was split: %s on %s is %s",
		(country, date, name, leaning, government) => {
			const shown = shownOn(country, date);
			expect([
				shown.leader?.name,
				shown.leaning,
				shown.government.label,
			]).toEqual([name, leaning, government]);
		},
	);

	it("marks every king and emperor as a monarchy, and nobody else", () => {
		const isMonarchy = (l: (typeof leaders)[number]) =>
			/^((First|Second) (Mexican Empire|Empire of Haiti)|Empire of Brazil|Kingdom of Brazil)$/.test(
				l.party,
			);
		const bad = leaders.filter(
			(l) => isMonarchy(l) !== (l.rulerType === "monarchy"),
		);
		expect(bad.map(describeLeader)).toEqual([]);
	});

	it("marks every colony, royal governor and US official as foreign rule", () => {
		const bad = leaders.filter(
			(l) =>
				(l.leaning === leanings.COLONIAL ||
					["Royal Governor", "United States Government"].includes(l.party)) &&
				getGovernment(regimePeriods, l.Country.name, l.tookOffice, l).type !==
					"foreignRule",
		);
		expect(bad.map(describeLeader)).toEqual([]);
	});
});

describe("the same case gets the same answer", () => {
	it("gives US officials abroad and Puerto Rico the rating of the US president", () => {
		const bad = leaders.filter((l) => {
			const isUs =
				l.party === "United States Government" ||
				(l.Country.name === "Puerto Rico" && l.leaning !== leanings.COLONIAL);
			const after = new Date(l.tookOffice);
			after.setUTCDate(after.getUTCDate() + 2);
			return (
				isUs &&
				shownOn("United States of America", formatDateParam(after)).leader
					?.leaning !== l.leaning
			);
		});
		expect(bad.map(describeLeader)).toEqual([]);
	});

	it("rates leaders of several countries the same in each", () => {
		const problems: string[] = [];
		const compare = (a: string, b: string, from: string, to: string) => {
			for (
				let day = parseDateParam(from);
				day < parseDateParam(to);
				day.setMonth(day.getMonth() + 3)
			) {
				const date = formatDateParam(day);
				const [x, y] = [shownOn(a, date), shownOn(b, date)];
				if (x.leaning !== y.leaning || x.government.type !== y.government.type)
					problems.push(`${a} and ${b}, ${date}`);
			}
		};
		// The Central American federation, and Panama as part of Colombia
		for (const country of [
			"El Salvador",
			"Honduras",
			"Nicaragua",
			"Costa Rica",
		])
			compare("Guatemala", country, "1789-01-01", "1838-01-01");
		compare("Colombia", "Panama", "1821-12-01", "1903-11-01");
		expect(problems).toEqual([]);
	});

	it("only rates one person differently in two terms where that was checked", () => {
		// They changed sides or were rated term by term by a dataset. See research/ for each.
		const checked = [
			"Alessandri",
			"Alarcón",
			"Belaúnde",
			"Batista",
			"Fernández",
			"Ibáñez",
			"Leguía",
			"Monagas",
			"Mosquera",
			"Murillo Toro",
			"Núñez",
			"Paz Estenssoro",
			"Santa Anna",
			// Governor of Cuba under one president, then president himself
			"Taft",
		];
		const people = groupLeaders(
			leaders.filter((l) =>
				(
					[leanings.LEFT, leanings.CENTRIST, leanings.RIGHT] as number[]
				).includes(l.leaning),
			),
			(l) => l.name.split(" - ")[0].replace(/ I+$/, ""),
		);
		const changed = [...people]
			.filter(([, terms]) => new Set(terms.map((l) => l.leaning)).size > 1)
			.map(([name]) => name)
			// Bodies, not people
			.filter((name) => !/Junta|Council|Triumvirate/.test(name))
			.filter((name) => !checked.some((c) => name.includes(c)));
		expect(changed).toEqual([]);
	});
});

/** Every pattern is drawn on every country. These are the ones that can be seen on a country. */
const visiblePatterns = (map: Element, shape: Element | null) =>
	[...map.querySelectorAll("path.opacity-100")]
		.filter((x) => x.getAttribute("d") === shape?.getAttribute("d"))
		.map((x) => x.getAttribute("fill"));

describe("the map, the panel and the key agree", () => {
	const rgb = (color: string | null) => (color ?? "").replace(/\s/g, "");

	it.each([
		"1789-06-01",
		"1800-01-01",
		"1812-01-01",
		"1815-06-01",
		"1818-01-01",
		"1822-08-01",
		"1830-01-01",
		"1850-01-01",
		"1862-01-01",
		"1872-06-01",
		"1882-06-01",
		"1900-01-01",
		"1906-10-01",
		"1920-01-01",
		"1934-01-01",
		"1950-01-01",
		"1965-06-01",
		"1980-01-01",
		"2000-01-01",
		formatDateParam(new Date()),
	])("on %s", (date) => {
		search.date = date;
		const { container: key } = render(<Key />);
		const { container: map } = render(<Latamap />);

		// Every key row: its label, and the color or pattern of its swatch
		const swatches = new Map(
			[...key.querySelectorAll("div.flex.items-center")].map((row) => {
				const swatch = row.firstElementChild as HTMLElement;
				const pattern =
					swatch
						.querySelectorAll("rect")[1]
						?.getAttribute("fill")
						?.replace("-key)", ")") ?? null;
				return [
					row.textContent ?? "",
					swatch.tagName === "DIV"
						? rgb(swatch.style.backgroundColor)
						: pattern,
				];
			}),
		);

		for (const country of covered) {
			const { leader, leaning, government } = shownOn(country, date);
			const shape = map.querySelector(`[aria-label="Select ${country}"]`);
			// All patterns are drawn on every country, and only the visible one counts
			const visible = visiblePatterns(map, shape);
			expect(visible.length, `${country}: patterns`).toBeLessThanOrEqual(1);
			const pattern = visible[0] ?? null;

			// The country's color and pattern are the ones the key gives for its labels
			expect(swatches.has(leaning ?? ""), `${country}: ${leaning} in key`).toBe(
				true,
			);
			expect(
				rgb(shape?.getAttribute("fill") ?? null),
				`${country}: color`,
			).toBe(swatches.get(leaning ?? ""));
			const type = government.type && governmentTypes[government.type].label;
			expect(swatches.has(type ?? ""), `${country}: ${type} in key`).toBe(true);
			expect(pattern, `${country}: pattern`).toBe(swatches.get(type ?? ""));

			// The panel says the same in words
			search.country = country;
			const { container: panel, unmount } = render(<DataPanel />);
			const text = (label: string) =>
				within(panel).getByText(label).closest("dt")?.nextElementSibling
					?.textContent;
			expect(text("Leader")).toBe(leader?.name);
			expect(text("Political Leaning")).toBe(leaning);
			expect(text("Regime Type")).toBe(government.label);
			const links = (label: string) =>
				within(panel)
					.getByText(label)
					.closest("dt")
					?.nextElementSibling?.querySelectorAll("a").length;
			expect(links("Regime Type"), `${country}: government links`).toBe(1);
			expect(links("Political Leaning"), `${country}: leaning links`).toBe(
				leader?.leaning === leanings.UNRATED ? 0 : 1,
			);
			unmount();
		}
	});

	it("leaves the countries without data plain gray", () => {
		search.date = "2000-01-01";
		const { container: map } = render(<Latamap />);
		for (const country of ignored.filter((name) => countryNames.has(name))) {
			const shape = screen.getByLabelText(`Select ${country}`);
			expect(rgb(shape.getAttribute("fill"))).toBe("rgb(209,213,219)");
			expect(visiblePatterns(map, shape)).toEqual([]);
		}
	});
});

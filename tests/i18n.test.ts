import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { events } from "~/data/events";
import { countryNames } from "~/data/map";
import { isTranslated, monarchs, splitData, translateData } from "~/i18n/data";
import { eventTranslations } from "~/i18n/events";
import { languageRedirectScript } from "~/i18n/locale";
import { messages } from "~/i18n/messages";
import { countries, leaders } from "../prisma/seed/leaders";

const partyNames = new Set(
	readFileSync("research/party-names.csv", "utf8")
		.trim()
		.split("\n")
		.slice(1)
		// country, label_before, name: any of them quoted if it holds a comma
		.map((row) => [...row.matchAll(/("([^"]*)"|[^,]*)(,|$)/g)][2])
		.map((x) => x[2] ?? x[1]),
);
/** The United States' parties are already in their own language, so they have no row there. */
const usParties = [
	"Federalist Party",
	"Democratic-Republican Party",
	"Democratic Party",
	"Whig Party",
	"Republican Party",
	"National Union Party",
];

describe("what the database holds", () => {
	it("has a translation or a recorded original name for every party", () => {
		const unknown = leaders.flatMap(({ id, party, countryId }) =>
			splitData(party)
				.map((x) => x.replace(/ \((Concordancia|Modernista)\)$/, ""))
				.filter(
					(x) =>
						!isTranslated(x) &&
						!partyNames.has(x) &&
						!([1, 23].includes(countryId) && usParties.includes(x)),
				)
				.map((x) => `${id} ${x}`),
		);
		expect(unknown).toEqual([]);
	});

	it("has a translation for every junta, colony and other description in a leader's place", () => {
		const description =
			/\b(of|the|and|first|second|leader|colonial|french|spanish|junta|council|government|triumvirate|occupation|republic|confederation|state|states|kingdom|regency|directory|governors?)\b/i;
		const untranslated = leaders.flatMap(({ id, name }) =>
			splitData(name)
				.filter((x) => description.test(x) && !isTranslated(x))
				.map((x) => `${id} ${x}`),
		);
		expect(untranslated).toEqual([]);
	});

	it("translates every monarch, and no other person", () => {
		const names = leaders
			.filter((l) => l.rulerType === "monarchy" && / (I|II|VI)$/.test(l.name))
			.map((l) => l.name);
		expect([...new Set(names)].sort()).toEqual(Object.keys(monarchs).sort());
		expect(translateData("Ernesto Samper Pizano", "es")).toBe(
			"Ernesto Samper Pizano",
		);
		expect(translateData("João VI", "es")).toBe("Juan VI");
	});

	it("has a translation for every country", () => {
		for (const name of [...countryNames, ...countries.map((c) => c.name)])
			expect(isTranslated(name), name).toBe(true);
	});

	it("translates only the descriptions in a name of several parts", () => {
		const name =
			"Military Junta - Hugo Banzer, Andrés Selich Chop, Jaime Florentino Mendieta";
		expect(translateData(name, "en")).toBe(name);
		expect(translateData(name, "es")).toBe(
			"Junta Militar - Hugo Banzer, Andrés Selich Chop, Jaime Florentino Mendieta",
		);
		expect(translateData("Simón Bolívar - Gran Colombia", "pt")).toBe(
			"Simón Bolívar - Grã-Colômbia",
		);
		expect(
			translateData(
				"Partido Nacional / Partido Blanco / Civic-Military Dictatorship",
				"es",
			),
		).toBe("Partido Nacional / Partido Blanco / Dictadura cívico-militar");
	});

	it("has every event in every language", () => {
		expect(Object.keys(eventTranslations).sort()).toEqual(
			events.map((x) => x.title).sort(),
		);
	});
});

describe("site texts", () => {
	it.each(["es", "pt"] as const)(
		"has as many paragraphs in %s as in English",
		(locale) => {
			for (const key of [
				"mapInformationText",
				"disclaimerText",
				"methodologyText",
			] as const)
				expect(messages[locale][key]).toHaveLength(messages.en[key].length);
		},
	);
});

describe("language redirect", () => {
	const replace = vi.fn();
	const visit = (url: string, languages: string[]) => {
		replace.mockClear();
		const { pathname, search, hash } = new URL(url, "https://www.latamap.com");
		new Function("location", "navigator", languageRedirectScript)(
			{ pathname, search, hash, replace },
			{ languages },
		);
		return replace.mock.calls[0]?.[0];
	};
	beforeEach(() => localStorage.clear());

	it.each([
		[["es-MX", "en"], "/es"],
		[["pt-BR"], "/pt"],
		[["pt-PT"], "/pt"],
		[["en-US", "es"], undefined],
		[["fr-FR"], undefined],
		[["ca", "es"], "/es"],
		[[], undefined],
	])("sends a browser in %s to %s", (languages, expected) => {
		expect(visit("/", languages)).toBe(expected);
	});

	it("keeps the rest of the address", () => {
		expect(visit("/?utm_source=x#a", ["es"])).toBe("/es?utm_source=x#a");
	});

	it("leaves shared links in the language they were shared in", () => {
		expect(visit("/es", ["en-US"])).toBeUndefined();
		expect(visit("/pt?date=1950-01-01", ["es"])).toBeUndefined();
		expect(visit("/?date=1950-01-01", ["es"])).toBeUndefined();
		expect(visit("/?country=Brazil", ["es"])).toBeUndefined();
	});

	it("prefers the language the visitor picked", () => {
		localStorage.setItem("latamap-language", "en");
		expect(visit("/", ["es"])).toBeUndefined();
		localStorage.setItem("latamap-language", "pt");
		expect(visit("/", ["en-US"])).toBe("/pt");
	});

	it("still works when the browser blocks storage", () => {
		const blocked = vi
			.spyOn(Storage.prototype, "getItem")
			.mockImplementation(() => {
				throw new Error("blocked");
			});
		expect(visit("/", ["es"])).toBe("/es");
		blocked.mockRestore();
	});
});

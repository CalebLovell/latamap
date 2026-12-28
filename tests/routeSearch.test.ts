import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("~/env", () => ({ env: { RESEND_API_KEY: "test-key" } }));
vi.mock("~/db", () => ({ prisma: {} }));

const { Route } = await import("~/routes/{-$locale}/index");
const validateSearch = Route.options.validateSearch as (
	search: Record<string, unknown>,
) => Record<string, unknown>;

describe("index route headers", () => {
	it("caches on the CDN only, so browsers always revalidate", () => {
		const headers = Route.options.headers as () => Record<string, string>;
		expect(headers()["Cache-Control"]).toBe(
			"public, max-age=0, s-maxage=60, stale-while-revalidate=300",
		);
	});
});

describe("index route validateSearch", () => {
	it("applies defaults for an empty search", () => {
		expect(validateSearch({})).toEqual({
			menu: false,
			timeline: false,
			key: true,
			panel: true,
			dateModal: false,
			disclaimerModal: false,
			feedbackModal: false,
			scheme: "default",
			date: expect.any(String),
			country: "United States of America",
		});
	});

	it("only recognizes the exact boolean literal, not truthy/falsy lookalikes", () => {
		// menu/timeline require === true to flip on; any other value defaults false.
		const result = validateSearch({
			menu: "yes",
			timeline: 1,
			key: "no",
			panel: 0,
		});
		expect(result.menu).toBe(false);
		expect(result.timeline).toBe(false);
		// key/panel require === false to flip off; any other value defaults true.
		expect(result.key).toBe(true);
		expect(result.panel).toBe(true);
	});

	it("only flips key/panel to false with an explicit false, and menu/timeline to true with an explicit true", () => {
		const result = validateSearch({
			menu: true,
			timeline: true,
			key: false,
			panel: false,
		});
		expect(result).toMatchObject({
			menu: true,
			timeline: true,
			key: false,
			panel: false,
		});
	});

	it("falls back to the default scheme for any value other than 'inverted'", () => {
		expect(validateSearch({ scheme: "inverted" }).scheme).toBe("inverted");
		expect(validateSearch({ scheme: "default" }).scheme).toBe("default");
		expect(validateSearch({ scheme: "bogus" }).scheme).toBe("default");
		expect(validateSearch({ scheme: 123 }).scheme).toBe("default");
	});

	it("passes through a string date as-is", () => {
		expect(validateSearch({ date: "2020-06-15" }).date).toBe("2020-06-15");
	});

	it("falls back to today's date for a non-string date", () => {
		const result = validateSearch({ date: 12345 });
		expect(typeof result.date).toBe("string");
		expect(result.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
	});

	it("accepts a country that exists in countryNames", () => {
		expect(validateSearch({ country: "Brazil" }).country).toBe("Brazil");
	});

	it("falls back to the default country for an unknown country name", () => {
		expect(validateSearch({ country: "Narnia" }).country).toBe(
			"United States of America",
		);
	});

	it("falls back to the default country for a non-string value", () => {
		expect(validateSearch({ country: 42 }).country).toBe(
			"United States of America",
		);
	});
});

describe("index route date stripping", () => {
	const stripToday = Route.options.search
		?.middlewares?.[1] as unknown as (opts: {
		search: Record<string, unknown>;
		next: (s: Record<string, unknown>) => Record<string, unknown>;
	}) => Record<string, unknown>;
	const next = (s: Record<string, unknown>) => s;

	afterEach(() => vi.useRealTimers());

	it("drops the date from the URL when it is today", () => {
		vi.useFakeTimers({ now: new Date(2024, 4, 10, 12) });
		expect(stripToday({ search: { date: "2024-05-10" }, next })).toEqual({});
	});

	it("keeps yesterday's date once midnight has passed", () => {
		vi.useFakeTimers({ now: new Date(2024, 4, 10, 23, 59) });
		expect(stripToday({ search: { date: "2024-05-10" }, next })).toEqual({});
		vi.setSystemTime(new Date(2024, 4, 11, 0, 1));
		expect(stripToday({ search: { date: "2024-05-10" }, next })).toEqual({
			date: "2024-05-10",
		});
	});
});

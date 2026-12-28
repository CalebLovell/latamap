import { expect, type Locator, test } from "@playwright/test";

const box = async (locator: Locator) => {
	const rect = await locator.boundingBox();
	if (!rect) throw new Error("not visible");
	return { ...rect, right: rect.x + rect.width, bottom: rect.y + rect.height };
};
type Box = Awaited<ReturnType<typeof box>>;
const overlaps = (a: Box, b: Box) =>
	a.x < b.right && b.x < a.right && a.y < b.bottom && b.y < a.bottom;

// Paraguay wraps two rows; Argentina has the longest leader name in the data.
const languages = [
	{
		path: "/",
		feedback: "Feedback",
		foreignRule: "Foreign Rule",
		event: "American Revolution",
	},
	{
		path: "/es",
		feedback: "Comentarios",
		foreignRule: "Dominio extranjero",
		event: "Revolución estadounidense",
	},
	{
		path: "/pt",
		feedback: "Feedback",
		foreignRule: "Domínio estrangeiro",
		event: "Revolução Americana",
	},
];
const cases = [
	{ width: 360, height: 600 },
	{ width: 411, height: 764 },
].flatMap((viewport) =>
	["Paraguay", "Argentina"].flatMap((country) =>
		languages.map((language) => ({ viewport, country, language })),
	),
);
for (const { viewport, country, language } of cases) {
	test(`nothing overlaps on a ${viewport.width}px phone showing ${country} at ${language.path}`, async ({
		page,
	}) => {
		await page.setViewportSize(viewport);
		await page.goto(`${language.path}?country=${country}&date=1812-12-26`);
		const rows = page.locator("dl dd");
		await expect(rows).toHaveCount(5, { timeout: 15000 });

		const boxes = await Promise.all((await rows.all()).map(box));
		const icons = await Promise.all(
			(await page.locator("dl dt svg").all()).map(box),
		);
		boxes.forEach((row, i) => {
			expect(
				Math.abs(icons[i].y - row.y),
				"icon is on the first line",
			).toBeLessThan(3);
			if (i > 0)
				expect(
					row.y - boxes[i - 1].bottom,
					"space between rows",
				).toBeGreaterThanOrEqual(4);
		});

		const panel = await box(page.locator("dl").locator(".."));
		const feedback = await box(
			page.getByRole("button", { name: language.feedback, exact: true }),
		);
		expect(overlaps(panel, feedback), "feedback tab covers the panel").toBe(
			false,
		);
		const key = await box(page.getByText(language.foreignRule).last());
		const year = await box(page.getByRole("slider").first().getByText("1812"));
		expect(overlaps(key, year), "year covers the key").toBe(false);
	});
}

for (const { path, event } of languages) {
	test(`every menu link fits on one line at ${path}`, async ({ page }) => {
		await page.setViewportSize({ width: 360, height: 600 });
		await page.goto(`${path}?menu=true&date=2000-09-27`);
		const rows = page.getByRole("dialog").locator("button.w-full, a.w-full");
		await expect(rows).toHaveCount(8, { timeout: 15000 });
		for (const row of await rows.all()) {
			expect((await box(row)).height, await row.innerText()).toBeLessThan(45);
		}
	});

	test(`the date is centered in the header at ${path}`, async ({ page }) => {
		for (const width of [360, 390, 1000]) {
			await page.setViewportSize({ width, height: 600 });
			await page.goto(`${path}?date=2000-09-27`);
			const heading = page.getByRole("heading", { level: 1 });
			const date = await box(heading.locator(".."));
			expect(
				Math.abs((date.x + date.right) / 2 - width / 2),
				`at ${width}px`,
			).toBeLessThan(2);
			const picker = await box(page.locator("header nav button"));
			expect(
				overlaps(date, picker),
				`picker covers the date at ${width}px`,
			).toBe(false);
		}
	});

	test(`the header and the timeline fit on a phone at ${path}`, async ({
		page,
	}) => {
		await page.setViewportSize({ width: 360, height: 600 });
		// The longest month in Spanish and Portuguese
		await page.goto(`${path}?timeline=true&date=2000-09-27`);
		const list = page.getByRole("list").filter({ hasText: event });
		await expect(list).toBeVisible({ timeout: 15000 });
		await expect
			.poll(async () => (await box(list)).right)
			.toBeLessThanOrEqual(360);
		expect((await box(page.getByRole("banner"))).height).toBe(48);
		expect(
			(await box(page.getByRole("heading", { level: 1 }))).height,
			"date is on one line",
		).toBeLessThan(30);
	});
}

test("the speed controls fit on a phone and stay put as the speed changes", async ({
	page,
}) => {
	await page.setViewportSize({ width: 360, height: 600 });
	for (const { path } of languages) {
		await page.goto(`${path}?date=2000-09-27`);
		const slower = page.getByTitle(/Decrease|Reducir|Diminuir/);
		const faster = page.getByTitle(/Increase|Aumentar/);
		// The year only shows once the page is interactive
		await expect(
			page.getByRole("slider").first().getByText("2000"),
		).toBeVisible({ timeout: 15000 });
		const start = await box(faster);
		await faster.click();
		await expect(page.getByText(/1\.5x$/)).toBeVisible();
		expect((await box(faster)).x, `at ${path}`).toBe(start.x);
		const captions = page
			.locator("main p")
			.filter({ hasText: /x$|^(Slower|Faster|Más|Mais) ?/ });
		await expect(captions).toHaveCount(3);
		const boxes = await Promise.all((await captions.all()).map(box));
		boxes.slice(1).forEach((b, i) => {
			expect(
				b.x - boxes[i].right,
				`space between captions at ${path}`,
			).toBeGreaterThanOrEqual(4);
		});
		expect(boxes[0].x).toBeGreaterThanOrEqual(0);
		expect(boxes[2].right).toBeLessThanOrEqual(360);
		expect((await box(slower)).bottom).toBeLessThanOrEqual(600);
	}
});

import { expect, test } from "@playwright/test";

const title = {
	en: "Latin American Political History Map",
	es: "Mapa de la historia política de América Latina",
	pt: "Mapa da história política da América Latina",
};

for (const [browser, path, lang] of [
	["es-MX", "/es", "es"],
	["pt-BR", "/pt", "pt-BR"],
	["fr-FR", "/", "en"],
]) {
	test.describe(`a browser in ${browser}`, () => {
		test.use({ locale: browser });

		test(`opens ${path}`, async ({ page }) => {
			await page.goto("/");
			await expect(page).toHaveURL(path);
			await expect(page.locator("html")).toHaveAttribute("lang", lang);
		});

		test("opens a shared link in the language it was shared in", async ({
			page,
		}) => {
			await page.goto("/?date=1950-01-01");
			await expect(page).toHaveTitle(title.en);
			await page.goto("/pt?date=1950-01-01");
			await expect(page).toHaveTitle(title.pt);
		});
	});
}

test("remembers the language picked in the header", async ({ page }) => {
	await page.goto("/?country=Brazil&date=1820-01-01");
	// The button does nothing until the page has loaded its scripts.
	await expect(async () => {
		await page.getByRole("button", { name: "Language: English" }).click();
		await expect(page.getByRole("link", { name: "Español" })).toBeVisible({
			timeout: 1000,
		});
	}).toPass();
	await page.getByRole("link", { name: "Español" }).click();
	await expect(page).toHaveURL(/\/es\?.*country=Brazil/);
	await expect(page).toHaveTitle(title.es);
	await expect(page.locator("html")).toHaveAttribute("lang", "es");
	await expect(page.locator("dl")).toContainText("Juan VI");

	await page.goto("/");
	await expect(page).toHaveURL("/es");
});

test("keeps party names as they are and translates descriptions", async ({
	page,
}) => {
	for (const [path, junta] of [
		["/", "Military Junta"],
		["/es", "Junta Militar"],
		["/pt", "Junta Militar"],
	]) {
		await page.goto(`${path}?country=Colombia&date=1957-06-01`);
		await expect(page.locator("dl")).toContainText(junta);
		await page.goto(`${path}?country=Colombia&date=1995-01-01`);
		await expect(page.locator("dl")).toContainText(
			"Partido Liberal Colombiano",
		);
	}
});

test("shows the United States' code in the page's language", async ({
	page,
}) => {
	for (const [path, code] of [
		["/", "USA"],
		["/es", "EE.\u00a0UU."],
		["/pt", "EUA"],
	]) {
		await page.goto(`${path}?date=1950-01-01`);
		await expect(
			page.locator("svg text").filter({ hasText: /^(USA|EE\.\sUU\.|EUA)$/ }),
		).toHaveText(code);
		await expect(
			page.locator("svg text").filter({ hasText: /^MEX$/ }),
		).toBeVisible();
	}
});

test("has no page for other languages", async ({ page }) => {
	await page.goto("/en?date=1950-01-01");
	await expect(page).toHaveURL("/?date=1950-01-01");
	expect((await page.goto("/fr"))?.status()).toBe(404);
});

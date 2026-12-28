import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

for (const [name, path] of [
	["the map", "/?date=1977-06-01&country=Argentina"],
	[
		"the Spanish map with the timeline",
		"/es?date=1977-06-01&country=Argentina&timeline=true",
	],
	["the menu", "/?menu=true"],
	["the date picker", "/?dateModal=true"],
	["the explanation", "/?disclaimerModal=true"],
	["the feedback form", "/?feedbackModal=true"],
	["the page for a wrong address", "/nope"],
]) {
	test(`${name} has no accessibility problems`, async ({ page }) => {
		await page.emulateMedia({ reducedMotion: "reduce" });
		await page.goto(path);
		await page.waitForLoadState("networkidle");
		// Panels fade in, and half-faded text has too little contrast
		await page.waitForTimeout(700);
		const { violations } = await new AxeBuilder({ page }).analyze();
		expect(
			violations.map(
				(x) => `${x.id}: ${x.nodes.map((node) => node.target).join(", ")}`,
			),
		).toEqual([]);
	});
}

test("a wrong address says so in the visitor's language and leads to the map", async ({
	page,
}) => {
	const response = await page.goto("/es/nope");
	expect(response?.status()).toBe(404);
	await expect(page.locator("html")).toHaveAttribute("lang", "es");
	await expect(
		page.getByRole("heading", { name: "Página no encontrada" }),
	).toBeVisible();
	await page.getByRole("link", { name: "Ir al mapa" }).click();
	await expect(page).toHaveURL("/es");
	await expect(page.locator("dl")).toBeVisible();
});

test("social images, icons and search files exist", async ({
	page,
	request,
	baseURL,
}) => {
	await page.goto("/");
	const image = await page
		.locator("meta[property='og:image']")
		.getAttribute("content");
	expect(image).toBe("https://www.latamap.com/og-image.png");
	const icons = await page
		.locator("link[rel*=icon]")
		.evaluateAll((links) => links.map((x) => x.getAttribute("href")));
	const manifest = await (await request.get("/manifest.json")).json();
	const files = [
		"/og-image.png",
		"/robots.txt",
		"/sitemap.xml",
		"/llms.txt",
		"/.well-known/security.txt",
		...icons,
		...manifest.icons.map((x: { src: string }) => `/${x.src}`),
	];
	for (const file of files) {
		expect((await request.get(`${baseURL}${file}`)).status(), file ?? "").toBe(
			200,
		);
	}
});

test("works with only a keyboard", async ({ page, browserName }) => {
	test.skip(
		browserName === "webkit",
		"Safari only tabs to buttons when a setting is on",
	);
	await page.goto("/?date=1977-06-01");
	await page.waitForLoadState("networkidle");
	await page.keyboard.press("Tab");
	await expect(page.getByTitle("Open Menu")).toBeFocused();
	await page.keyboard.press("Enter");
	const menu = page.getByRole("dialog");
	await expect(menu).toBeVisible();
	await page.keyboard.press("Escape");
	await expect(menu).toBeHidden();

	await page.getByRole("button", { name: "Language: English" }).focus();
	await page.keyboard.press("Enter");
	await expect(page.getByRole("link", { name: "Português" })).toBeVisible();
	await page.keyboard.press("Escape");
	await expect(page.getByRole("link", { name: "Português" })).toBeHidden();

	await page.getByRole("button", { name: "Select Chile" }).focus();
	await page.keyboard.press("Enter");
	await expect(page.getByRole("heading", { name: "Chile" })).toBeVisible();
	await page.keyboard.press("ArrowRight");
	await expect(page).toHaveURL(/date=1978-06-01/);
});

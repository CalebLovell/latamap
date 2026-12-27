import { expect, type Page, test } from "@playwright/test";

const open = async (page: Page, path = "/?menu=true") => {
	await page.goto(path);
	await page.waitForLoadState("networkidle");
};

test.describe("Menu on a computer", () => {
	const menu = (page: Page) => page.getByRole("complementary", { name: "Menu" });

	test("opens and closes from the header", async ({ page }) => {
		await open(page, "/");
		await expect(menu(page)).not.toBeVisible();
		await page.getByTitle("Open Menu").click();
		await expect(menu(page)).toBeVisible();
		await page.getByTitle("Close Menu").click();
		await expect(menu(page)).not.toBeVisible();
	});

	test("stays open while its buttons say what they will do next", async ({ page }) => {
		await open(page);
		const press = (name: string) => menu(page).getByRole("button", { name, exact: true }).click();

		await press("Hide Legend");
		await expect(page.getByText("Closed Autocracy")).not.toBeVisible();
		await press("Show Legend");
		await expect(page.getByText("Closed Autocracy")).toBeVisible();

		await press("Hide Data Panel");
		await expect(page.locator("dl")).not.toBeVisible();
		await press("Show Data Panel");
		await expect(page.locator("dl")).toBeVisible();

		await press("Show the Left in Blue");
		await expect(page).toHaveURL(/scheme=inverted/);
		await press("Show the Left in Red");
		await expect(page).not.toHaveURL(/scheme=inverted/);

		await expect(menu(page)).toBeVisible();
	});

	test("is still there after picking a date", async ({ page }) => {
		await open(page);
		await menu(page).getByRole("button", { name: "Select a Date" }).click();
		const dialog = page.getByRole("dialog");
		await expect(dialog).toBeVisible();
		await page.keyboard.press("Escape");
		await expect(dialog).not.toBeVisible();
		await expect(menu(page)).toBeVisible();
	});

	for (const width of [768, 1024, 1280, 1920]) {
		test(`doesn't cover the map or the timeline at ${width}px`, async ({ page }) => {
			await page.setViewportSize({ width, height: 800 });
			await open(page, "/?menu=true&timeline=true");
			const right = async () => {
				const box = await menu(page).boundingBox();
				return box ? box.x + box.width : 0;
			};
			const left = async (selector: string) => (await page.locator(selector).first().boundingBox())?.x ?? 0;
			expect(await right()).toBe(320);
			expect(await left("main")).toBeGreaterThanOrEqual(320);
			expect(await left("section:has(ol)")).toBeGreaterThanOrEqual(320);
		});
	}
});

test.describe("Menu on a phone", () => {
	test.use({ viewport: { width: 390, height: 764 } });

	test("covers the page and closes with its own button", async ({ page }) => {
		await open(page, "/");
		await page.getByTitle("Open Menu").click();
		const menu = page.getByRole("dialog");
		await expect(menu.getByRole("button", { name: "Hide Legend" })).toBeVisible();
		await menu.getByRole("button", { name: "Close" }).click();
		await expect(menu).not.toBeVisible();
	});

	test("makes way for the date picker", async ({ page }) => {
		await open(page);
		const menu = page.getByRole("dialog").filter({ hasText: "Map Controls" });
		await menu.getByRole("button", { name: "Select a Date" }).click();
		await expect(page.getByRole("button", { name: "Select a Year" })).toBeVisible();
		await expect(menu).not.toBeVisible();
	});
});

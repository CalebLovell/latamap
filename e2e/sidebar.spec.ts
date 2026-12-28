import { expect, test } from "@playwright/test";

test.describe("Sidebar Menu", () => {
	test("opens from the header and lists map controls", async ({ page }) => {
		await page.goto("/");
		await page.waitForLoadState("networkidle");
		await page.getByTitle("Open Menu").click();

		const sidebar = page.getByRole("dialog");
		await expect(
			sidebar.getByRole("button", { name: "Select a Date" }),
		).toBeVisible();
		await expect(
			sidebar.getByRole("button", { name: "Show the Left in Blue" }),
		).toBeVisible();
		await expect(
			sidebar.getByRole("button", { name: "Hide Legend" }),
		).toBeVisible();
		await expect(
			sidebar.getByRole("button", { name: "Hide Data Panel" }),
		).toBeVisible();
	});

	test("closes via the Close button", async ({ page }) => {
		await page.goto("/?menu=true");
		await page.waitForLoadState("networkidle");
		const sidebar = page.getByRole("dialog");
		await expect(sidebar).toBeVisible();
		await sidebar.getByRole("button", { name: "Close" }).click();
		await expect(sidebar).not.toBeVisible();
	});

	test("Select a Date opens the date modal and closes the menu", async ({
		page,
	}) => {
		await page.goto("/?menu=true");
		await page.waitForLoadState("networkidle");
		const sidebar = page
			.getByRole("dialog")
			.filter({ has: page.getByRole("button", { name: "Select a Date" }) });
		await sidebar.getByRole("button", { name: "Select a Date" }).click();

		const dateDialog = page
			.getByRole("dialog")
			.filter({ has: page.getByRole("button", { name: "Select a Year" }) });
		await expect(dateDialog).toBeVisible();
		await expect(sidebar).not.toBeVisible();
	});

	test("stays open while its buttons say what they will do next", async ({
		page,
	}) => {
		await page.goto("/?menu=true");
		await page.waitForLoadState("networkidle");
		const sidebar = page.getByRole("dialog");
		const press = (name: string) =>
			sidebar.getByRole("button", { name, exact: true }).click();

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

		await expect(sidebar).toBeVisible();
	});
});

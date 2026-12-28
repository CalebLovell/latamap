import { expect, test } from "@playwright/test";

// Reads the seeded database through the running site, so it also checks the seed script and the server.
const cases = [
	{
		country: "Panama",
		date: "1812-01-01",
		leader: "Viceroyalty of New Granada",
		leaning: "Colonial",
		government: "Foreign Rule",
	},
	{
		country: "Haiti",
		date: "1815-01-01",
		leader: "Alexandre Pétion",
		leaning: "Left",
		government: "Closed Autocracy",
	},
	{
		country: "Mexico",
		date: "1866-01-01",
		leader: "Maximilian I",
		leaning: "Center",
		government: "Closed Autocracy",
	},
	{
		country: "Venezuela",
		date: "1816-01-01",
		leader: "Captaincy General of Venezuela",
		leaning: "Colonial",
		government: "Foreign Rule",
	},
	{
		country: "Cuba",
		date: "1906-10-01",
		leader: "William Howard Taft",
		leaning: "Center",
		government: "Foreign Rule",
	},
	{
		country: "Brazil",
		date: "2000-01-01",
		leader: "Fernando Henrique Cardoso",
		leaning: "Left",
		government: "Democracy",
	},
];

for (const { country, date, leader, leaning, government } of cases) {
	test(`shows who governed ${country} on ${date}`, async ({ page }) => {
		await page.goto(`/?country=${country}&date=${date}&panel=true&key=true`);
		const value = (label: string) =>
			page
				.locator("dt", { hasText: label })
				.locator("xpath=following-sibling::dd[1]");
		await expect(value("Leader")).toHaveText(leader, { timeout: 15000 });
		await expect(value("Political Leaning")).toHaveText(leaning);
		await expect(value("Regime Type")).toHaveText(government);
	});
}

import { expect, test } from "@playwright/test";

test("the update card opens feedback and the explanation, and stays closed", async ({
	page,
}) => {
	await page.goto("/");
	const card = page.getByRole("region", {
		name: "The map just got a big update",
	});
	await expect(card).toBeVisible({ timeout: 15000 });

	await card.getByRole("button", { name: "How it works" }).click();
	await expect(
		page.getByRole("heading", { name: "Map Explanation" }),
	).toBeVisible();
	await page.goto("/");

	await card.getByRole("button", { name: "Send Feedback" }).click();
	await expect(
		page.getByRole("heading", { name: "Send Feedback" }),
	).toBeVisible();
	await page.goto("/");

	await card.getByRole("button", { name: "Close" }).click();
	await expect(card).toBeHidden();
	await page.reload();
	await expect(
		page.getByRole("button", { name: "Feedback", exact: true }),
	).toBeVisible();
	await page.waitForTimeout(1000);
	await expect(card).toBeHidden();
});

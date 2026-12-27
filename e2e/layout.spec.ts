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
for (const viewport of [{ width: 360, height: 600 }, { width: 411, height: 764 }]) {
	for (const country of ["Paraguay", "Argentina"]) {
		test(`nothing overlaps on a ${viewport.width}px phone showing ${country}`, async ({ page }) => {
			await page.setViewportSize(viewport);
			await page.goto(`/?country=${country}&date=1812-12-26`);
			const rows = page.locator("dl dd");
			await expect(rows).toHaveCount(5, { timeout: 15000 });

			const boxes = await Promise.all((await rows.all()).map(box));
			const icons = await Promise.all((await page.locator("dl dt svg").all()).map(box));
			boxes.forEach((row, i) => {
				expect(Math.abs(icons[i].y - row.y), "icon is on the first line").toBeLessThan(3);
				if (i > 0) expect(row.y - boxes[i - 1].bottom, "space between rows").toBeGreaterThanOrEqual(4);
			});

			const panel = await box(page.locator("dl"));
			const feedback = await box(page.getByRole("button", { name: "Feedback", exact: true }));
			expect(overlaps(panel, feedback), "feedback tab covers the panel").toBe(false);
			const key = await box(page.getByText("Foreign Rule").last());
			const year = await box(page.getByRole("slider").first().getByText("1812"));
			expect(overlaps(key, year), "year covers the key").toBe(false);
		});
	}
}

test("the timeline fits on a phone", async ({ page }) => {
	await page.setViewportSize({ width: 360, height: 600 });
	await page.goto("/?timeline=true");
	const list = page.getByRole("list").filter({ hasText: "American Revolution" });
	await expect(list).toBeVisible({ timeout: 15000 });
	await expect.poll(async () => (await box(list)).right).toBeLessThanOrEqual(360);
});

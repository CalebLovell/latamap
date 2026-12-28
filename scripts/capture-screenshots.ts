/**
 * Takes the README's screenshots, the way a 1920×1080 laptop shows the site. The dates are fixed,
 * so they only change when the site or its data does.
 *
 *   npm run screenshots
 */
import { mkdir, stat } from "node:fs/promises";
import path from "node:path";
import { chromium } from "@playwright/test";
import { updateCardKey } from "../src/components/UpdateCard";
import { withPreview } from "./preview-server";

const OUTPUT_DIR = path.resolve(".github/assets/screenshots");

const PAGES = [
	{ name: "dictatorships", path: "/?date=1977-06-01&country=Argentina" },
	{ name: "pink-tide", path: "/?date=2009-01-20&country=Brazil&timeline=true" },
	{ name: "independence", path: "/?date=1822-10-12&country=Mexico" },
	{ name: "spanish", path: "/es?date=1959-02-16&country=Cuba" },
	{ name: "launch-week", path: "/?date=2023-06-12&country=Colombia" },
];

await withPreview(3108, async (origin) => {
	const browser = await chromium.launch();
	try {
		await mkdir(OUTPUT_DIR, { recursive: true });
		for (const { name, path: route } of PAGES) {
			const page = await browser.newPage({
				viewport: { width: 1920, height: 1080 },
				reducedMotion: "reduce",
			});
			await page.addInitScript(
				(key) => localStorage.setItem(key, "true"),
				updateCardKey,
			);
			await page.goto(origin + route, { waitUntil: "networkidle" });
			await page.evaluate(() => document.fonts.ready);
			// Colors and panels fade in
			await page.waitForTimeout(1500);
			const file = path.join(OUTPUT_DIR, `${name}.jpg`);
			await page.screenshot({
				path: file,
				type: "jpeg",
				quality: 85,
				animations: "disabled",
			});
			await page.close();
			console.log(
				`${name}.jpg: ${Math.round((await stat(file)).size / 1024)} KB`,
			);
		}
	} finally {
		await browser.close();
	}
});

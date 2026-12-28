/**
 * Draws the social preview image from the real map, and every smaller icon from public/icon-512.png.
 *
 *   npm run icons
 */
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "@playwright/test";
import { withPreview } from "./preview-server";

const PUBLIC_DIR = path.resolve("public");
// Android crops a maskable icon to any shape, but never inside the middle 80%
const MASKABLE_LOGO_SHARE = 0.7;
const MAP_DATE = "/?date=2009-01-20&country=Brazil&key=false&panel=false";

const base64 = async (file: string) =>
	(await readFile(path.join(PUBLIC_DIR, file))).toString("base64");
const logoUrl = `data:image/png;base64,${await base64("icon-512.png")}`;
const fontUrl = `data:font/woff2;base64,${await base64("fonts/inter.woff2")}`;

const previewCard = (map: string) => `<!doctype html><style>
	@font-face { font-family: Inter; font-weight: 100 900; src: url(${fontUrl}); }
	* { margin: 0; box-sizing: border-box; }
	body { width: 1200px; height: 630px; overflow: hidden; font-family: Inter; color: #111827; display: flex; align-items: center;
		background: radial-gradient(at bottom right, #ffe2e2, #ffedd4, #dbeafe); }
	body::before { content: ""; position: absolute; inset: 0 0 auto; height: 10px; background: linear-gradient(90deg, #51a2ff, #ff8904, #ff6467); }
	div { width: 640px; padding-left: 72px; }
	h1 { font-size: 68px; line-height: 1.08; font-weight: 800; letter-spacing: -0.03em; }
	p { margin-top: 28px; font-size: 30px; line-height: 1.35; color: #364153; }
	svg { flex: 1; height: 600px; margin-top: 10px; }
	svg text, .opacity-0 { display: none; }
</style>
<div><h1>Latin American Political History Map</h1><p>Who governed, and where they stood, on any day since 1789</p></div>${map}`;

const icon = (logoShare: number, background: string) => `<!doctype html><style>
	* { margin: 0; }
	body { height: 100vh; display: grid; place-items: center; background: ${background}; }
	img { width: ${logoShare * 100}vw; }
</style><img src="${logoUrl}" alt="">`;

/** An .ico file is a PNG with a short header in front */
const toIco = (png: Buffer, size: number) => {
	const header = Buffer.alloc(22);
	header.writeUInt16LE(1, 2); // It's an icon
	header.writeUInt16LE(1, 4); // with one image
	header.writeUInt8(size, 6);
	header.writeUInt8(size, 7);
	header.writeUInt16LE(1, 10); // color planes
	header.writeUInt16LE(32, 12); // bits per pixel
	header.writeUInt32LE(png.byteLength, 14);
	header.writeUInt32LE(header.byteLength, 18);
	return Buffer.concat([header, png]);
};

await withPreview(3108, async (origin) => {
	const browser = await chromium.launch();
	try {
		const site = await browser.newPage();
		await site.goto(origin + MAP_DATE);
		const map = await site
			.locator("main svg[viewBox='-4 10 360 480']")
			.evaluate((x) => x.outerHTML);

		const images = [
			{
				file: "og-image.png",
				width: 1200,
				height: 630,
				html: previewCard(map),
			},
			{ file: "apple-touch-icon.png", width: 180, html: icon(0.9, "#fff") },
			{ file: "icon-192.png", width: 192, html: icon(1, "transparent") },
			{
				file: "icon-maskable-512.png",
				width: 512,
				html: icon(MASKABLE_LOGO_SHARE, "#fff"),
			},
			{ file: "favicon.ico", width: 32, html: icon(1, "transparent") },
		];
		for (const { file, width, height = width, html } of images) {
			const page = await browser.newPage({ viewport: { width, height } });
			await page.setContent(html, { waitUntil: "networkidle" });
			await page.evaluate(() => document.fonts.ready);
			const png = await page.screenshot({ omitBackground: true });
			await writeFile(
				path.join(PUBLIC_DIR, file),
				file.endsWith(".ico") ? toIco(png, width) : png,
			);
			await page.close();
			console.log(`${file}: ${Math.round(png.byteLength / 1024)} KB`);
		}
	} finally {
		await browser.close();
	}
});

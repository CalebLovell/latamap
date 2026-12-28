/**
 * Scores the map out of 100 with Lighthouse, as a phone sees it. Run after a build:
 *
 *   npx dotenv -e .env -- tsx scripts/lighthouse.ts
 */
import { spawn } from "node:child_process";
import { appendFileSync } from "node:fs";
import http from "node:http";
import { createGzip } from "node:zlib";
import { withPreview } from "./preview-server";

const PREVIEW_PORT = 3109;
const PORT = 3112;

// Vercel compresses what it sends and Vite's preview doesn't, which would make every score too low
const proxy = http.createServer((request, response) => {
	const upstream = http.request(
		{
			host: "localhost",
			port: PREVIEW_PORT,
			path: request.url,
			method: request.method,
			headers: request.headers,
		},
		(answer) => {
			const headers = { ...answer.headers };
			if (!/text|javascript|json|svg/.test(headers["content-type"] ?? "")) {
				response.writeHead(answer.statusCode ?? 500, headers);
				answer.pipe(response);
				return;
			}
			delete headers["content-length"];
			response.writeHead(answer.statusCode ?? 500, {
				...headers,
				"content-encoding": "gzip",
			});
			answer.pipe(createGzip()).pipe(response);
		},
	);
	upstream.on("error", () => response.destroy());
	request.pipe(upstream);
});

await withPreview(PREVIEW_PORT, async () => {
	await new Promise<void>((resolve) => proxy.listen(PORT, resolve));
	// Another process, because this one has to keep answering Lighthouse's requests
	const lighthouse = spawn(
		"npx",
		[
			"--yes",
			"lighthouse@13",
			`http://localhost:${PORT}/`,
			"--quiet",
			"--output=json",
			"--chrome-flags=--headless --no-sandbox",
		],
		{ stdio: ["ignore", "pipe", "inherit"] },
	);
	let output = "";
	for await (const chunk of lighthouse.stdout) output += chunk;
	const categories: { title: string; score: number }[] = Object.values(
		JSON.parse(output).categories,
	);
	const summary = `Lighthouse: ${categories.map((x) => `${x.title} ${Math.round(x.score * 100)}`).join(", ")}\n`;
	console.log(summary);
	if (process.env.GITHUB_STEP_SUMMARY)
		appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary);
});
proxy.close();
proxy.closeAllConnections();

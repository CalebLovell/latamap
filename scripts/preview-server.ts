import { spawn } from "node:child_process";

/** Serves the last `npm run build` with the database from .env, and stops it when `use` is done. */
export const withPreview = async (
	port: number,
	use: (origin: string) => Promise<void>,
) => {
	const origin = `http://localhost:${port}`;
	const server = spawn(
		process.execPath,
		[
			"node_modules/vite/bin/vite.js",
			"preview",
			"--port",
			String(port),
			"--strictPort",
		],
		{
			stdio: "ignore",
		},
	);
	try {
		for (let attempt = 0; ; attempt++) {
			const isUp = await fetch(origin).then(
				(res) => res.ok,
				() => false,
			);
			if (isUp) break;
			if (attempt === 60 || server.exitCode !== null) {
				throw new Error(
					"The site didn't start. Is the database running (`npm run db:dev`), and is the site built?",
				);
			}
			await new Promise((resolve) => setTimeout(resolve, 500));
		}
		await use(origin);
	} finally {
		server.kill();
	}
};

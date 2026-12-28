/**
 * Starts or stops the local dev database: Postgres in a background process, no Docker.
 *
 *   npm run db:dev
 *   npm run db:dev:stop
 */
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import {
	getPrismaDevServerConnection,
	startPrismaDevServer,
} from "@prisma/dev";
import { killServer } from "@prisma/dev/internal/state";

const name = "latamap";
const findUrl = async () =>
	(await getPrismaDevServerConnection({ name }))?.databaseUrl;

async function start() {
	let url = await findUrl();
	if (!url) {
		const server = spawn(
			process.execPath,
			[...process.execArgv, fileURLToPath(import.meta.url), "serve"],
			{
				detached: true,
				stdio: "ignore",
			},
		);
		server.unref();
		const deadline = Date.now() + 30_000;
		while (!url) {
			if (server.exitCode !== null || Date.now() > deadline) {
				throw new Error(
					"The database didn't start. Run `npx tsx scripts/dev-db.ts serve` to see why.",
				);
			}
			await new Promise((resolve) => setTimeout(resolve, 200));
			url = await findUrl();
		}
	}
	console.log(
		`Local database "${name}" is running. DATABASE_URL for .env:\n${url}`,
	);
}

const command = process.argv[2];
if (command === "serve")
	await startPrismaDevServer({ name, persistenceMode: "stateful" });
else if (command === "stop")
	console.log((await killServer(name)) ? "Stopped." : "It wasn't running.");
else await start();

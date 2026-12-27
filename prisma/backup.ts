/**
 * Saves the map's tables to a file, or puts a saved file back. Works before and after the academic-sources migrations.
 *
 *   npm run db:backup:prod
 *   npm run db:restore:prod -- backups/<file>.json
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';

type Row = Record<string, unknown>;
type Backup = Record<string, Row[]>;

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
/** Parents first, so rows go in without breaking foreign keys. */
const tables = ['Country', 'Leader', 'RegimePeriod'];

const existingTables = async () => {
	const found = await prisma.$queryRaw<{ name: string }[]>`
		SELECT table_name::text AS name FROM information_schema.tables WHERE table_schema = current_schema()`;
	return tables.filter((table) => found.some(({ name }) => name === table));
};

const describe = (backup: Backup) =>
	Object.entries(backup)
		.map(([table, rows]) => `${table} ${rows.length}`)
		.join(', ');

async function save() {
	const backup: Backup = {};
	for (const table of await existingTables()) {
		// Postgres writes the rows as text, so dates keep their exact value.
		const [{ rows }] = await prisma.$queryRawUnsafe<{ rows: string }[]>(
			`SELECT coalesce(json_agg(t ORDER BY t.id), '[]')::text AS rows FROM "${table}" t`,
		);
		backup[table] = JSON.parse(rows);
	}
	if (!backup.Leader?.length) throw new Error('No leaders found, so nothing was saved. Is this the right database?');
	mkdirSync('backups', { recursive: true });
	const file = `backups/${new Date().toISOString().slice(0, 19).replaceAll(':', '-')}.json`;
	writeFileSync(file, JSON.stringify(backup));
	console.log(`Backup saved to ${file}\nRows: ${describe(backup)}`);
}

async function restore(file: string) {
	const backup: Backup = JSON.parse(readFileSync(file, 'utf8'));
	if (!backup.Country?.length || !backup.Leader?.length) throw new Error(`${file} is not a complete backup, so nothing was changed.`);
	const existing = await existingTables();
	// One transaction: either everything is put back or nothing changes.
	await prisma.$transaction(
		[
			...[...existing].reverse().map((table) => prisma.$executeRawUnsafe(`DELETE FROM "${table}"`)),
			...existing
				.filter((table) => backup[table]?.length)
				.map((table) => {
					// Only the saved columns, so columns added since then get their defaults.
					const columns = Object.keys(backup[table][0])
						.map((column) => `"${column}"`)
						.join(', ');
					return prisma.$executeRawUnsafe(
						`INSERT INTO "${table}" (${columns}) SELECT ${columns} FROM json_populate_recordset(null::"${table}", $1::json)`,
						JSON.stringify(backup[table]),
					);
				}),
		],
	);
	console.log(`Restored ${file}\nRows: ${describe(backup)}`);
}

const [command, file] = process.argv.slice(2);
const run = command === 'save' ? save() : command === 'restore' && file ? restore(file) : Promise.reject(new Error('Use: save, or restore <file>'));

run
	.catch((error) => {
		console.error(error instanceof Error ? error.message : error);
		process.exitCode = 1;
	})
	.finally(() => prisma.$disconnect());

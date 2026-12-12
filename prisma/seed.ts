import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';

import { countries, createdAt, leaders, parseSeedDate } from './seed/leaders';

const adapter = new PrismaPg({
	connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

async function main() {
	const upsertCountryPromises = countries.map(({ id, name }) => {
		return prisma.country.upsert({
			where: { id },
			update: { name },
			create: { id, name, createdAt },
		});
	});
	const seededCountries = await Promise.all(upsertCountryPromises);
	console.log({ seededCountries });

	const upsertLeaderPromises = leaders.map(({ id, countryId, name, party, leaning, tookOffice, leftOffice }) => {
		const tookOfficeDate = parseSeedDate(tookOffice);
		const leftOfficeDate = leftOffice ? parseSeedDate(leftOffice) : null;
		return prisma.leader.upsert({
			where: { id },
			update: { countryId, name, party, leaning, tookOffice: tookOfficeDate, leftOffice: leftOfficeDate },
			create: { id, countryId, name, party, leaning, tookOffice: tookOfficeDate, leftOffice: leftOfficeDate, createdAt },
		});
	});
	const seededLeaders = await Promise.all(upsertLeaderPromises);
	console.log({ seededLeaders: seededLeaders.length });
}

main()
	.catch(e => {
		console.error(e);
		process.exit(1);
	})
	.finally(async () => {
		await prisma.$disconnect();
	});

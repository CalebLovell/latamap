import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';

import { countries, createdAt, leaders, parseSeedDate } from './seed/leaders';
import { regimePeriods } from './seed/regimes';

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

	const upsertLeaderPromises = leaders.map(
		({ id, countryId, name, party, leaning, leaningSource, leaningSourceUrl, rulerType, tookOffice, leftOffice }) => {
			const data = {
				countryId,
				name,
				party,
				leaning,
				leaningSource,
				leaningSourceUrl,
				rulerType: rulerType ?? null,
				tookOffice: parseSeedDate(tookOffice),
				leftOffice: leftOffice ? parseSeedDate(leftOffice) : null,
			};
			return prisma.leader.upsert({
				where: { id },
				update: data,
				create: { id, ...data, createdAt },
			});
		},
	);
	// Upserting never removes entries dropped from the seed files, and they would overlap their replacements.
	const dropped = { id: { notIn: leaders.map(({ id }) => id) } };
	const removedLeaders = await prisma.leader.findMany({ where: dropped, select: { id: true, name: true }, orderBy: { id: 'asc' } });
	await prisma.leader.deleteMany({ where: dropped });
	console.log({ removedLeaders: removedLeaders.map(({ id, name }) => `${id} ${name}`) });

	const seededLeaders = await Promise.all(upsertLeaderPromises);
	console.log({ seededLeaders: seededLeaders.length });

	// Regime periods are generated wholesale from the source data, so replace them rather than upsert.
	const [, seededRegimes] = await prisma.$transaction([
		prisma.regimePeriod.deleteMany(),
		prisma.regimePeriod.createMany({ data: regimePeriods }),
	]);
	console.log({ seededRegimePeriods: seededRegimes.count });
}

main()
	.catch(e => {
		console.error(e);
		process.exit(1);
	})
	.finally(async () => {
		await prisma.$disconnect();
	});

import { all } from "@prisma/orm-postgres/orm-client";

import { db } from "../src/db";
import { countries, createdAt, leaders, parseSeedDate } from "./seed/leaders";
import { regimePeriods } from "./seed/regimes";

async function main() {
	const { Country, Leader } = db.orm.public;

	const upsertCountryPromises = countries.map(({ id, name }) => {
		return Country.upsert({
			create: { id, name, createdAt },
			update: { name },
		});
	});
	const seededCountries = await Promise.all(upsertCountryPromises);
	console.log({ seededCountries });

	const upsertLeaderPromises = leaders.map(
		({
			id,
			countryId,
			name,
			party,
			leaning,
			leaningSource,
			leaningSourceUrl,
			rulerType,
			tookOffice,
			leftOffice,
		}) => {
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
			return Leader.upsert({
				create: { id, ...data, createdAt },
				update: data,
			});
		},
	);
	// Upserting never removes entries dropped from the seed files, and they would overlap their replacements.
	const dropped = Leader.where(({ id }) =>
		id.notIn(leaders.map((leader) => leader.id)),
	);
	const removedLeaders = await dropped
		.select("id", "name")
		.orderBy(({ id }) => id.asc())
		.all();
	await dropped.deleteAll();
	console.log({
		removedLeaders: removedLeaders.map(({ id, name }) => `${id} ${name}`),
	});

	const seededLeaders = await Promise.all(upsertLeaderPromises);
	console.log({ seededLeaders: seededLeaders.length });

	// Regime periods are generated wholesale from the source data, so replace them rather than upsert.
	const seededRegimes = await db.transaction(async ({ orm }) => {
		await orm.public.RegimePeriod.where(all()).deleteAll();
		return orm.public.RegimePeriod.createAndCount(regimePeriods);
	});
	console.log({ seededRegimePeriods: seededRegimes });
}

main()
	.catch((e) => {
		console.error(e);
		process.exit(1);
	})
	.finally(async () => {
		await db.close();
	});

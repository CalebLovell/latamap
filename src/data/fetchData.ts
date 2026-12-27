import { createServerFn } from "@tanstack/react-start";
import { db } from "~/db";

// Only the name goes to the browser. Selecting it in `include` would type Country as possibly null.
const withCountryName = <Row extends { Country: { name: string } }>(
	row: Row,
) => ({ ...row, Country: { name: row.Country.name } });

export const fetchData = createServerFn({
	method: "GET",
}).handler(async () => {
	const { Leader, RegimePeriod } = db.orm.public;

	const [leaders, mostRecentUpdate, newestLeader, regimePeriods] =
		await Promise.all([
			Leader.select(
				"name",
				"party",
				"leaning",
				"leaningSource",
				"leaningSourceUrl",
				"rulerType",
				"tookOffice",
				"leftOffice",
			)
				.include("Country")
				.all(),
			Leader.select("createdAt")
				.orderBy((leader) => leader.createdAt.desc())
				.first(),
			Leader.select("name", "tookOffice")
				.include("Country")
				.where((leader) => leader.tookOffice.lte(new Date()))
				.orderBy((leader) => leader.tookOffice.desc())
				.first(),
			RegimePeriod.select(
				"regime",
				"startYear",
				"endYear",
				"source",
				"sourceUrl",
			)
				.include("Country")
				.all(),
		]);

	return {
		leaders: leaders.map(withCountryName),
		regimePeriods: regimePeriods.map(withCountryName),
		lastUpdated: mostRecentUpdate?.createdAt ?? new Date(),
		mostRecentLeader: newestLeader && withCountryName(newestLeader),
	};
});

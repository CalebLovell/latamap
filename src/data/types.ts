import { formatDateParam, toDateKey } from "~/utils/date";

export type LeaderReturn = {
	name: string;
	party: string;
	leaning: number;
	leaningSource: string;
	leaningSourceUrl: string | null;
	rulerType: string | null;
	tookOffice: Date;
	leftOffice: Date | null;
	Country: { name: string };
};

export type LeaderSeed = {
	id: number;
	countryId: number;
	name: string;
	party: string;
	leaning: number;
	leaningSource: SourceKey;
	leaningSourceUrl: string | null;
	rulerType?: RulerType;
	tookOffice: string;
	leftOffice: string | null;
};

export type RegimePeriodReturn = {
	regime: number;
	startYear: number;
	endYear: number | null;
	source: string;
	sourceUrl: string | null;
	Country: { name: string };
};

export type RegimePeriodSeed = {
	countryId: number;
	regime: number;
	startYear: number;
	endYear: number | null;
	source: SourceKey;
	sourceUrl: string;
};

/** Who coded a value. Every leaning and regime row names one of these. Herre, Brambor and DPI code economic policy; Huber & Stephens, Wiesehomeier and KAS code politics overall. */
export const sources = {
	herre: {
		name: `Herre (2023), Global Leader Ideology`,
		shortName: `Herre 2023`,
		url: `https://doi.org/10.1017/S0007123422000217`,
	},
	brambor: {
		name: `Brambor, Lindvall & Stjernquist (2017), Ideology of Heads of Government`,
		shortName: `Brambor et al. 2017`,
		url: `https://heads-of-government.github.io`,
	},
	huberStephens: {
		name: `Huber & Stephens (2012), Latin America and the Caribbean Political Dataset`,
		shortName: `Huber & Stephens 2012`,
		url: `https://huberandstephens.web.unc.edu/common-works/data/`,
	},
	wiesehomeier: {
		name: `Wiesehomeier, expert surveys of Latin American presidents and parties (2006, 2015)`,
		shortName: `Wiesehomeier expert survey`,
		url: `https://wiesehomeier.net/prepps/previous-rounds/`,
	},
	kas: {
		name: `Konrad Adenauer Foundation (2026), Latin America's Party Landscape Shifts to the Right`,
		shortName: `Konrad Adenauer Foundation 2026`,
		url: `https://www.kas.de/en/web/auslandsinformationen/artikel/detail/-/content/latin-america-s-party-landscape-shifts-to-the-right`,
	},
	dpi: {
		name: `Database of Political Institutions 2023`,
		shortName: `DPI 2023`,
		url: `https://data.iadb.org/dataset/the-database-of-political-institutions-dpi-2023`,
	},
	lied: {
		name: `Lexical Index of Electoral Democracy (LIED)`,
		shortName: `LIED`,
		url: `https://doi.org/10.1177/0010414015581050`,
	},
	vdem: {
		name: `Varieties of Democracy (V-Dem), version 16`,
		shortName: `V-Dem`,
		url: `https://www.v-dem.net/data/the-v-dem-dataset/`,
	},
	bti: {
		name: `Bertelsmann Transformation Index (BTI) 2026, Peru country report`,
		shortName: `BTI 2026`,
		url: `https://bti-project.org/en/reports/country-report/PER`,
	},
	cidob: {
		name: `CIDOB, Biographies of Political Leaders`,
		shortName: `CIDOB`,
		url: `https://www.cidob.org/biografias_lideres_politicos`,
	},
	encyclopedia: {
		name: `Encyclopedia.com, biographies from reference works`,
		shortName: `Encyclopedia.com`,
		url: `https://www.encyclopedia.com`,
	},
	newWorld: {
		name: `New World Encyclopedia`,
		shortName: `New World Encyclopedia`,
		url: `https://www.newworldencyclopedia.org`,
	},
	wikipedia: {
		name: `Wikipedia, political position on the page of the leader, their party or their period`,
		shortName: `Wikipedia`,
		url: `https://en.wikipedia.org`,
	},
	latamap: {
		name: `Latamap`,
		shortName: `Wikipedia`,
		url: null,
	},
	none: {
		name: `No published rating`,
		shortName: `No published rating`,
		url: null,
	},
} as const;

export type SourceKey = keyof typeof sources;

export const getSource = (key: string) =>
	key in sources ? sources[key as SourceKey] : sources.latamap;

/** LIED regime categories, ordered from least to most democratic (as published by Our World in Data). */
export const regimes = {
	NON_ELECTORAL_AUTOCRACY: 0,
	ONE_PARTY_AUTOCRACY: 1,
	MULTI_PARTY_AUTOCRACY_UNELECTED_EXECUTIVE: 2,
	MULTI_PARTY_AUTOCRACY: 3,
	EXCLUSIVE_DEMOCRACY: 4,
	MALE_DEMOCRACY: 5,
	ELECTORAL_DEMOCRACY: 6,
	FULL_DEMOCRACY: 7,
} as const;

/** The government types the map, the panel and the key all use. Each has its own look on the map (see RegimePatterns); a democracy is the only one without a pattern. */
export const governmentTypes = {
	democracy: { label: `Democracy`, pattern: null },
	autocracy: { label: `Autocracy`, pattern: `government-autocracy` },
	closedAutocracy: {
		label: `Closed Autocracy`,
		pattern: `government-closed-autocracy`,
	},
	foreignRule: { label: `Foreign Rule`, pattern: `government-foreign-rule` },
} as const;

export type GovernmentType = keyof typeof governmentTypes;

/** Which type each LIED category belongs to. "Closed" = one party or no elections. */
export const regimeTypes: Record<number, GovernmentType> = {
	0: `closedAutocracy`,
	1: `closedAutocracy`,
	2: `autocracy`,
	3: `autocracy`,
	4: `democracy`,
	5: `democracy`,
	6: `democracy`,
	7: `democracy`,
};

/** Fill for countries with no leader data at the selected date, and for unrated leaders. */
export const noDataColor = `rgb(209,213,219)`;

/** Fill for colonies. Picked to stay apart from every leaning color and gray, also for color-blind people. */
export const colonialColor = `rgb(188,122,92)`;

/** Ruler types that mean another country was in charge. */
export const foreignRulerTypes = [
	`spanishColony`,
	`portugueseColony`,
	`frenchColony`,
	`haitianRule`,
	`usOccupation`,
	`foreignOccupation`,
] as const;

/** Who held power during a leader's term, coded from V-Dem by research/scripts/easy_gains.py. The site only shows whether it was foreign rule. */
export const rulerTypes = [
	`military`,
	`monarchy`,
	...foreignRulerTypes,
] as const;

export type RulerType = (typeof rulerTypes)[number];

const guatemalaColony = `https://en.wikipedia.org/wiki/Captaincy_General_of_Guatemala`;
const rioDeLaPlata = `https://en.wikipedia.org/wiki/Viceroyalty_of_the_R%C3%ADo_de_la_Plata`;

/** Wikipedia pages behind foreign rule that V-Dem does not back: it does not cover these countries at the time, or only the larger territory they belonged to. */
export const foreignRulePages: Record<
	string,
	Partial<Record<RulerType, string>>
> = {
	Bolivia: { spanishColony: rioDeLaPlata },
	"Costa Rica": { spanishColony: guatemalaColony },
	Ecuador: {
		spanishColony: `https://en.wikipedia.org/wiki/Viceroyalty_of_New_Granada`,
	},
	"El Salvador": { spanishColony: guatemalaColony },
	Honduras: { spanishColony: guatemalaColony },
	Nicaragua: { spanishColony: guatemalaColony },
	Panama: {
		spanishColony: `https://en.wikipedia.org/wiki/Independence_of_Panama_from_Spain`,
	},
	Paraguay: { spanishColony: rioDeLaPlata },
	"Puerto Rico": {
		spanishColony: `https://en.wikipedia.org/wiki/Captaincy_General_of_Puerto_Rico`,
	},
	Uruguay: {
		spanishColony: rioDeLaPlata,
		foreignOccupation: `https://en.wikipedia.org/wiki/Portuguese_conquest_of_the_Banda_Oriental`,
	},
};

/** What backs foreign rule under a leader: V-Dem, unless a page is listed above. Undefined if the country governed itself. */
export const getForeignRuleSource = (leader: LeaderReturn | undefined) => {
	const type = foreignRulerTypes.find((x) => x === leader?.rulerType);
	if (!leader || !type) return undefined;
	const url = foreignRulePages[leader.Country.name]?.[type];
	return url ? { source: `latamap`, url } : { source: `vdem`, url: null };
};

/** LIED row that applies to a leader on a date. LIED rates each year as it stood on 31 December, so a leader who left during the year a rating changed keeps the one before it, as does a military ruler waiting to hand over to an elected successor. */
export const getRegimeByDate = (
	periods: RegimePeriodReturn[],
	country: string,
	date: Date,
	leader?: LeaderReturn,
) => {
	const own = periods.filter((p) => p.Country.name === country);
	const inYear = (year: number) =>
		own.find(
			(p) => p.startYear <= year && (p.endYear === null || year <= p.endYear),
		);
	const isDemocracy = (p: RegimePeriodReturn) =>
		regimeTypes[p.regime] === `democracy`;
	const year = date.getFullYear();
	const current = inYear(year);
	if (!current || !leader) return current;

	const tookOffice = new Date(leader.tookOffice).getUTCFullYear();
	const leftOffice = leader.leftOffice
		? new Date(leader.leftOffice).getUTCFullYear()
		: Number.POSITIVE_INFINITY;

	if (isDemocracy(current)) {
		let first = current;
		let before = inYear(first.startYear - 1);
		while (before && isDemocracy(before)) {
			first = before;
			before = inYear(first.startYear - 1);
		}
		const leftBeforeDemocracy = leftOffice === first.startYear;
		const isHandingOver =
			leader.rulerType === `military` &&
			tookOffice < first.startYear &&
			leftOffice === first.startYear + 1;
		if (before && (leftBeforeDemocracy || isHandingOver)) return before;
	}
	if (current.startYear === year && tookOffice < year && leftOffice === year)
		return inYear(year - 1) ?? current;
	return current;
};

/** The one government type of a country on a date, in the key's words, and the one source that decided it. */
export const getGovernment = (
	periods: RegimePeriodReturn[],
	country: string,
	date: Date,
	leader: LeaderReturn | undefined,
): {
	type: GovernmentType | undefined;
	label: string;
	source: { source: string; url: string | null } | undefined;
} => {
	const foreignRuleSource = getForeignRuleSource(leader);
	const regime = foreignRuleSource
		? undefined
		: getRegimeByDate(periods, country, date, leader);
	const type = foreignRuleSource
		? `foreignRule`
		: regime && regimeTypes[regime.regime];
	return {
		type,
		label: type ? governmentTypes[type].label : `No Data`,
		source:
			foreignRuleSource ??
			(regime && { source: regime.source, url: regime.sourceUrl }),
	};
};

export const leanings = {
	FAR_LEFT: 1,
	LEFT: 2,
	CENTER_LEFT: 3,
	CENTRIST: 4,
	CENTER_RIGHT: 5,
	RIGHT: 6,
	FAR_RIGHT: 7,
	/** A whole colonial government, such as a viceroyalty: neither left, center nor right, and its own color. */
	COLONIAL: 8,
	/** No dataset rates this leader as left, center or right. */
	UNRATED: 10,
} as const;

export const leaningLabels = {
	1: `Far Left`,
	2: `Left`,
	3: `Center Left`,
	4: `Center`,
	5: `Center Right`,
	6: `Right`,
	7: `Far Right`,
	8: `Colonial`,
	10: `No Data`,
};

export type MapKeyColorScheme = `default` | `inverted`;

export const getLeaningColors = (mapColorType: MapKeyColorScheme) => {
	const globalColors = {
		1: `rgb(157,0,0)`,
		2: `rgb(215,17,27)`,
		3: `rgb(223,139,139)`,
		4: `rgb(203,200,146)`,
		5: `rgb(147,184,200)`,
		6: `rgb(28,133,196)`,
		7: `rgb(0,96,147)`,
		8: colonialColor,
		10: noDataColor,
	};
	const usaColors = {
		7: `rgb(157,0,0)`,
		6: `rgb(215,17,27)`,
		5: `rgb(223,139,139)`,
		4: `rgb(203,200,146)`,
		3: `rgb(147,184,200)`,
		2: `rgb(28,133,196)`,
		1: `rgb(0,96,147)`,
		8: colonialColor,
		10: noDataColor,
	};
	return mapColorType === `default` ? globalColors : usaColors;
};

/** Leaders in office on a date. */
export const getLeadersByDate = (leaders: LeaderReturn[], date: Date) => {
	const day = formatDateParam(date);
	return leaders.filter((x) => {
		const tookOffice = toDateKey(x.tookOffice);
		const leftOffice = x.leftOffice ? toDateKey(x.leftOffice) : "9999-12-31";
		return tookOffice <= day && day <= leftOffice;
	});
};

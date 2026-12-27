import type { Country } from '../../src/generated/prisma/client.js';

import { argentina } from './argentina';
// import { belize } from './belize';
import { bolivia } from './bolivia';
import { brazil } from './brazil';
import { chile } from './chile';
import { colombia } from './colombia';
import { costaRica } from './costa-rica';
import { cuba } from './cuba';
import { dominicanRepublic } from './dominican-republic';
import { ecuador } from './ecuador';
import { elSalvador } from './el-salvador';
import { guatemala } from './guatemala';
// import { guyana } from './guyana';
import { haiti } from './haiti';
import { honduras } from './honduras';
// import { jamaica } from './jamaica';
import { mexico } from './mexico';
import { nicaragua } from './nicaragua';
import { panama } from './panama';
import { paraguay } from './paraguay';
import { peru } from './peru';
// import { suriname } from './suriname';
// import { trinidadAndTobago } from './trinidad-and-tobago';
import { uruguay } from './uruguay';
import { puertoRico, usa } from './usa';
import { venezuela } from './venezuela';

export const createdAt = new Date();

// Store each date at midnight UTC, whatever time zone the seed runs in; the app reads them by UTC day.
// Most files use "20 January 2025"; usa.ts already uses ISO strings.
export const parseSeedDate = (date: string) => new Date(/^\d{4}-/.test(date) ? date : `${date} UTC`);

export const countries: Country[] = [
	{ id: 1, name: `United States of America`, createdAt },
	{ id: 2, name: `Mexico`, createdAt },
	{ id: 3, name: `Guatemala`, createdAt },
	{ id: 4, name: `Belize`, createdAt },
	{ id: 5, name: `El Salvador`, createdAt },
	{ id: 6, name: `Honduras`, createdAt },
	{ id: 7, name: `Nicaragua`, createdAt },
	{ id: 8, name: `Costa Rica`, createdAt },
	{ id: 9, name: `Panama`, createdAt },
	{ id: 10, name: `Colombia`, createdAt },
	{ id: 11, name: `Venezuela`, createdAt },
	{ id: 12, name: `Ecuador`, createdAt },
	{ id: 13, name: `Guyana`, createdAt },
	{ id: 14, name: `Suriname`, createdAt },
	{ id: 15, name: `French Guiana`, createdAt },
	{ id: 16, name: `Peru`, createdAt },
	{ id: 17, name: `Bolivia`, createdAt },
	{ id: 18, name: `Paraguay`, createdAt },
	{ id: 19, name: `Brazil`, createdAt },
	{ id: 20, name: `Argentina`, createdAt },
	{ id: 21, name: `Uruguay`, createdAt },
	{ id: 22, name: `Chile`, createdAt },
	{ id: 23, name: `Puerto Rico`, createdAt },
	{ id: 24, name: `Cuba`, createdAt },
	{ id: 25, name: `Jamaica`, createdAt },
	{ id: 26, name: `Haiti`, createdAt },
	{ id: 27, name: `Dominican Republic`, createdAt },
	{ id: 28, name: `Trinidad and Tobago`, createdAt },
];

export const leaders = [
	...usa,
	...mexico,
	...guatemala,
	// ...belize,
	...elSalvador,
	...honduras,
	...nicaragua,
	...costaRica,
	...panama,
	...colombia,
	...venezuela,
	...ecuador,
	// ...guyana,
	// ...suriname,
	...peru,
	...bolivia,
	...brazil,
	...argentina,
	...chile,
	...paraguay,
	...uruguay,
	...cuba,
	// ...jamaica,
	...haiti,
	...dominicanRepublic,
	// ...trinidadAndTobago,
	...puertoRico,
];

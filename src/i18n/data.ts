import type { Locale } from "~/i18n/locale";

/**
 * Translations of what the database holds, by its English text. Only descriptions
 * are here. People keep their own name and parties the name they have in their own
 * country, in every language, so those are not (see research/party-names.csv).
 */
type Translations = Record<string, { es: string; pt: string }>;

const countries: Translations = {
	"United States of America": { es: `Estados Unidos`, pt: `Estados Unidos` },
	Mexico: { es: `México`, pt: `México` },
	Guatemala: { es: `Guatemala`, pt: `Guatemala` },
	Belize: { es: `Belice`, pt: `Belize` },
	"El Salvador": { es: `El Salvador`, pt: `El Salvador` },
	Honduras: { es: `Honduras`, pt: `Honduras` },
	Nicaragua: { es: `Nicaragua`, pt: `Nicarágua` },
	"Costa Rica": { es: `Costa Rica`, pt: `Costa Rica` },
	Panama: { es: `Panamá`, pt: `Panamá` },
	Colombia: { es: `Colombia`, pt: `Colômbia` },
	Venezuela: { es: `Venezuela`, pt: `Venezuela` },
	Ecuador: { es: `Ecuador`, pt: `Equador` },
	Guyana: { es: `Guyana`, pt: `Guiana` },
	Suriname: { es: `Surinam`, pt: `Suriname` },
	"French Guiana": { es: `Guayana Francesa`, pt: `Guiana Francesa` },
	Peru: { es: `Perú`, pt: `Peru` },
	Bolivia: { es: `Bolivia`, pt: `Bolívia` },
	Paraguay: { es: `Paraguay`, pt: `Paraguai` },
	Brazil: { es: `Brasil`, pt: `Brasil` },
	Argentina: { es: `Argentina`, pt: `Argentina` },
	Uruguay: { es: `Uruguay`, pt: `Uruguai` },
	Chile: { es: `Chile`, pt: `Chile` },
	"Puerto Rico": { es: `Puerto Rico`, pt: `Porto Rico` },
	Cuba: { es: `Cuba`, pt: `Cuba` },
	Jamaica: { es: `Jamaica`, pt: `Jamaica` },
	Haiti: { es: `Haití`, pt: `Haiti` },
	"Dominican Republic": {
		es: `República Dominicana`,
		pt: `República Dominicana`,
	},
	"Trinidad and Tobago": { es: `Trinidad y Tobago`, pt: `Trinidad e Tobago` },
};

/**
 * The codes on the map that change. The rest are international (ISO) codes that
 * also fit the Spanish and Portuguese names, such as DOM and SLV.
 */
const countryCodes: Translations = {
	USA: { es: `EE.\u00a0UU.`, pt: `EUA` },
};

export const translateCountryCode = (code: string, locale: Locale) =>
	locale === `en` ? code : (countryCodes[code]?.[locale] ?? code);

/** The only people whose name changes: each language has its own for a monarch. */
export const monarchs: Translations = {
	"Agustín I": { es: `Agustín I`, pt: `Agostinho I` },
	"Maximilian I": { es: `Maximiliano I`, pt: `Maximiliano I` },
	"João VI": { es: `Juan VI`, pt: `Dom João VI` },
	"Dom Pedro I": { es: `Pedro I`, pt: `Dom Pedro I` },
	"Dom Pedro II": { es: `Pedro II`, pt: `Dom Pedro II` },
	"Jacques I": { es: `Jacques I`, pt: `Jacques I` },
	"Faustin I": { es: `Faustino I`, pt: `Faustino I` },
};

/** Colonies, juntas, councils and other governments listed in place of a person. */
const governments: Translations = {
	"Articles of Confederation": {
		es: `Artículos de la Confederación`,
		pt: `Artigos da Confederação`,
	},
	"Captaincy General of Chile": {
		es: `Capitanía General de Chile`,
		pt: `Capitania-Geral do Chile`,
	},
	"Captaincy General of Cuba": {
		es: `Capitanía General de Cuba`,
		pt: `Capitania-Geral de Cuba`,
	},
	"Captaincy General of Guatemala": {
		es: `Capitanía General de Guatemala`,
		pt: `Capitania-Geral da Guatemala`,
	},
	"Captaincy General of Puerto Rico": {
		es: `Capitanía General de Puerto Rico`,
		pt: `Capitania-Geral de Porto Rico`,
	},
	"Captaincy General of Santo Domingo": {
		es: `Capitanía General de Santo Domingo`,
		pt: `Capitania-Geral de São Domingos`,
	},
	"Captaincy General of Venezuela": {
		es: `Capitanía General de Venezuela`,
		pt: `Capitania-Geral da Venezuela`,
	},
	"Civic-Military Council": {
		es: `Consejo Cívico-Militar`,
		pt: `Conselho Cívico-Militar`,
	},
	"Civic-Military Directory": {
		es: `Directorio Cívico-Militar`,
		pt: `Diretório Cívico-Militar`,
	},
	"Colonial Brazil": { es: `Brasil colonial`, pt: `Brasil Colônia` },
	"Council of Ministers": {
		es: `Consejo de Ministros`,
		pt: `Conselho de Ministros`,
	},
	"Council of Secretaries of State": {
		es: `Consejo de Secretarios de Estado`,
		pt: `Conselho de Secretários de Estado`,
	},
	"Executive Government Council": {
		es: `Consejo Ejecutivo de Gobierno`,
		pt: `Conselho Executivo de Governo`,
	},
	"First Provisional Government": {
		es: `Primer Gobierno Provisional`,
		pt: `Primeiro Governo Provisório`,
	},
	"First Regency": { es: `Primera Regencia`, pt: `Primeira Regência` },
	"First Republic of New Granada": {
		es: `Primera República de la Nueva Granada`,
		pt: `Primeira República de Nova Granada`,
	},
	"First Triumvirate": {
		es: `Primer Triunvirato`,
		pt: `Primeiro Triunvirato`,
	},
	"French Saint-Domingue": {
		es: `Saint-Domingue francés`,
		pt: `São Domingos francesa`,
	},
	"French Santo Domingo": {
		es: `Santo Domingo francés`,
		pt: `Santo Domingo francês`,
	},
	"Government Junta": { es: `Junta de Gobierno`, pt: `Junta de Governo` },
	"Governments of the Crisis": {
		es: `Gobiernos de la crisis`,
		pt: `Governos da crise`,
	},
	"Governor Intendants": {
		es: `Gobernadores intendentes`,
		pt: `Governadores intendentes`,
	},
	"Haitian Occupation of Santo Domingo": {
		es: `Ocupación haitiana de Santo Domingo`,
		pt: `Ocupação haitiana de Santo Domingo`,
	},
	"Independent State of Spanish Haiti": {
		es: `Estado Independiente del Haití Español`,
		pt: `Estado Independente do Haiti Espanhol`,
	},
	"Junta of Commanders of the Armed Forces": {
		es: `Junta de Comandantes de las Fuerzas Armadas`,
		pt: `Junta de Comandantes das Forças Armadas`,
	},
	"Junta of Generals": { es: `Junta de Generales`, pt: `Junta de Generais` },
	"Junta of Government": { es: `Junta de Gobierno`, pt: `Junta de Governo` },
	"Junta of National Reconstruction": {
		es: `Junta de Gobierno de Reconstrucción Nacional`,
		pt: `Junta de Governo de Reconstrução Nacional`,
	},
	"Junta of Observation": {
		es: `Junta de Observación`,
		pt: `Junta de Observação`,
	},
	"Liberal-Conservative Junta": {
		es: `Junta Liberal-Conservadora`,
		pt: `Junta Liberal-Conservadora`,
	},
	"Military Government Council": {
		es: `Junta Militar de Gobierno`,
		pt: `Junta Militar de Governo`,
	},
	"Military Junta": { es: `Junta Militar`, pt: `Junta Militar` },
	"Municipal Council of San Salvador": {
		es: `Concejo Municipal de San Salvador`,
		pt: `Conselho Municipal de San Salvador`,
	},
	"National Council of Government": {
		es: `Consejo Nacional de Gobierno`,
		pt: `Conselho Nacional de Governo`,
	},
	"No Leader": { es: `Sin gobernante`, pt: `Sem governante` },
	"Pentarchy of 1933": { es: `Pentarquía de 1933`, pt: `Pentarquia de 1933` },
	"Provisional Government Council": {
		es: `Consejo de Gobierno Provisional`,
		pt: `Conselho de Governo Provisório`,
	},
	"Provisional Government of Mexico": {
		es: `Gobierno Provisional de México`,
		pt: `Governo Provisório do México`,
	},
	"Republic of Panama": {
		es: `República de Panamá`,
		pt: `República do Panamá`,
	},
	"Revolutionary Council of Government": {
		es: `Consejo de Gobierno Revolucionario`,
		pt: `Conselho de Governo Revolucionário`,
	},
	"Revolutionary Government Junta": {
		es: `Junta Revolucionaria de Gobierno`,
		pt: `Junta Revolucionária de Governo`,
	},
	"Second Provisional Government": {
		es: `Segundo Gobierno Provisional`,
		pt: `Segundo Governo Provisório`,
	},
	"Second Regency": { es: `Segunda Regencia`, pt: `Segunda Regência` },
	"Second Republic of Venezuela": {
		es: `Segunda República de Venezuela`,
		pt: `Segunda República da Venezuela`,
	},
	"Second Triumvirate": {
		es: `Segundo Triunvirato`,
		pt: `Segundo Triunvirato`,
	},
	"Superior Governing Junta": {
		es: `Junta Superior Gubernativa`,
		pt: `Junta Superior Governativa`,
	},
	"Superior Leaders of the Revolutionary Movement": {
		es: `Jefes Superiores del Movimiento Revolucionario`,
		pt: `Chefes Superiores do Movimento Revolucionário`,
	},
	"Supreme Governing Junta": {
		es: `Suprema Junta Gubernativa`,
		pt: `Suprema Junta Governativa`,
	},
	"Supreme Government Council": {
		es: `Consejo Supremo de Gobierno`,
		pt: `Conselho Supremo de Governo`,
	},
	"Transitional Presidential Council": {
		es: `Consejo Presidencial de Transición`,
		pt: `Conselho Presidencial de Transição`,
	},
	Triumvirate: { es: `Triunvirato`, pt: `Triunvirato` },
	"United States Occupation": {
		es: `Ocupación estadounidense`,
		pt: `Ocupação estadunidense`,
	},
	"United States Occupation of the Dominican Republic": {
		es: `Ocupación estadounidense de la República Dominicana`,
		pt: `Ocupação estadunidense da República Dominicana`,
	},
	"Viceroyalty of New Granada": {
		es: `Virreinato de Nueva Granada`,
		pt: `Vice-Reino de Nova Granada`,
	},
	"Viceroyalty of New Spain": {
		es: `Virreinato de Nueva España`,
		pt: `Vice-Reino da Nova Espanha`,
	},
	"Viceroyalty of Peru": {
		es: `Virreinato del Perú`,
		pt: `Vice-Reino do Peru`,
	},
	"Viceroyalty of the Río de la Plata": {
		es: `Virreinato del Río de la Plata`,
		pt: `Vice-Reino do Rio da Prata`,
	},
};

/** The country a leader governed, where it was not today's: "Simón Bolívar - Gran Colombia". */
const formerCountries: Translations = {
	"Federal Republic of Central America": {
		es: `República Federal de Centroamérica`,
		pt: `República Federal da América Central`,
	},
	"Gran Colombia": { es: `Gran Colombia`, pt: `Grã-Colômbia` },
	"Granadine Confederation": {
		es: `Confederación Granadina`,
		pt: `Confederação Granadina`,
	},
	"Republic of Colombia": {
		es: `República de Colombia`,
		pt: `República da Colômbia`,
	},
	"Republic of New Granada": {
		es: `República de la Nueva Granada`,
		pt: `República de Nova Granada`,
	},
	"United Kingdom of Portugal, Brazil and the Algarves": {
		es: `Reino Unido de Portugal, Brasil y Algarve`,
		pt: `Reino Unido de Portugal, Brasil e Algarves`,
	},
	"United Provinces of the Río de la Plata": {
		es: `Provincias Unidas del Río de la Plata`,
		pt: `Províncias Unidas do Rio da Prata`,
	},
	"United States of Colombia": {
		es: `Estados Unidos de Colombia`,
		pt: `Estados Unidos da Colômbia`,
	},
};

/** What the party line says when it is not the name of a party. */
const affiliations: Translations = {
	"Argentine Armed Forces": {
		es: `Fuerzas Armadas Argentinas`,
		pt: `Forças Armadas da Argentina`,
	},
	"Armed Forces of Bolivia": {
		es: `Fuerzas Armadas de Bolivia`,
		pt: `Forças Armadas da Bolívia`,
	},
	"Armed Forces of El Salvador": {
		es: `Fuerza Armada de El Salvador`,
		pt: `Forças Armadas de El Salvador`,
	},
	"Armed Forces of Guatemala": {
		es: `Fuerzas Armadas de Guatemala`,
		pt: `Forças Armadas da Guatemala`,
	},
	"Armed Forces of Haiti": {
		es: `Fuerzas Armadas de Haití`,
		pt: `Forças Armadas do Haiti`,
	},
	"Armed Forces of Honduras": {
		es: `Fuerzas Armadas de Honduras`,
		pt: `Forças Armadas de Honduras`,
	},
	"Armed Forces of Uruguay": {
		es: `Fuerzas Armadas de Uruguay`,
		pt: `Forças Armadas do Uruguai`,
	},
	"Armed Forces of Venezuela": {
		es: `Fuerzas Armadas de Venezuela`,
		pt: `Forças Armadas da Venezuela`,
	},
	Bipartisan: { es: `Bipartidista`, pt: `Bipartidário` },
	"Brazilian Armed Forces": {
		es: `Fuerzas Armadas de Brasil`,
		pt: `Forças Armadas do Brasil`,
	},
	"Brazilian Provisional Government": {
		es: `Gobierno provisional brasileño`,
		pt: `Governo provisório brasileiro`,
	},
	"Central American Independence": {
		es: `Independencia de Centroamérica`,
		pt: `Independência da América Central`,
	},
	"Civic-Military Dictatorship": {
		es: `Dictadura cívico-militar`,
		pt: `Ditadura civil-militar`,
	},
	"Ecuadorian Armed Forces": {
		es: `Fuerzas Armadas del Ecuador`,
		pt: `Forças Armadas do Equador`,
	},
	"Empire of Brazil": { es: `Imperio del Brasil`, pt: `Império do Brasil` },
	"First Empire of Haiti": {
		es: `Primer Imperio de Haití`,
		pt: `Primeiro Império do Haiti`,
	},
	"First Mexican Empire": {
		es: `Primer Imperio Mexicano`,
		pt: `Primeiro Império Mexicano`,
	},
	"French Empire": { es: `Imperio francés`, pt: `Império Francês` },
	Independent: { es: `Independiente`, pt: `Independente` },
	"Kingdom of Brazil": { es: `Reino del Brasil`, pt: `Reino do Brasil` },
	"Kingdom of Spain": { es: `Reino de España`, pt: `Reino da Espanha` },
	Liberal: { es: `Liberal`, pt: `Liberal` },
	Military: { es: `Militar`, pt: `Militar` },
	Mixed: { es: `Mixto`, pt: `Misto` },
	"National Guard of Panama": {
		es: `Guardia Nacional de Panamá`,
		pt: `Guarda Nacional do Panamá`,
	},
	Nationalist: { es: `Nacionalista`, pt: `Nacionalista` },
	"Non-partisan": { es: `Sin partido`, pt: `Sem partido` },
	"Non-partisan Conservative": {
		es: `Conservador sin partido`,
		pt: `Conservador sem partido`,
	},
	"Non-partisan Liberal": {
		es: `Liberal sin partido`,
		pt: `Liberal sem partido`,
	},
	None: { es: `Ninguno`, pt: `Nenhum` },
	Peronist: { es: `Peronista`, pt: `Peronista` },
	"Peruvian Armed Forces": {
		es: `Fuerzas Armadas del Perú`,
		pt: `Forças Armadas do Peru`,
	},
	"Peru–Bolivian Confederation": {
		es: `Confederación Perú-Boliviana`,
		pt: `Confederação Peru-Boliviana`,
	},
	"Portuguese Empire": { es: `Imperio portugués`, pt: `Império Português` },
	"Republic of Haiti": { es: `República de Haití`, pt: `República do Haiti` },
	"Royal Governor": { es: `Gobernador real`, pt: `Governador real` },
	"Second Empire of Haiti": {
		es: `Segundo Imperio de Haití`,
		pt: `Segundo Império do Haiti`,
	},
	"Second Mexican Empire": {
		es: `Segundo Imperio Mexicano`,
		pt: `Segundo Império Mexicano`,
	},
	Socialist: { es: `Socialista`, pt: `Socialista` },
	Unaffiliated: { es: `Sin afiliación`, pt: `Sem filiação` },
	"United States Government": {
		es: `Gobierno de los Estados Unidos`,
		pt: `Governo dos Estados Unidos`,
	},
};

const translations: Translations = {
	...countries,
	...monarchs,
	...governments,
	...formerCountries,
	...affiliations,
};

/** Joins the parts of a name or party: "Junta - members - country", "party / party". */
const separators = /( - | \/ | & )/;

export const splitData = (text: string) =>
	text.split(separators).filter((_, i) => i % 2 === 0);

export const isTranslated = (part: string) => part in translations;

/** Translates each part that is a description and leaves names as they are. */
export const translateData = (text: string, locale: Locale) =>
	locale === `en`
		? text
		: text
				.split(separators)
				.map((part) => translations[part]?.[locale] ?? part)
				.join(``);

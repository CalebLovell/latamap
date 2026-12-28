export const locales = [`en`, `es`, `pt`] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = `en`;

/** Each language in its own words, for the switch. */
export const localeNames: Record<Locale, string> = {
	en: `English`,
	es: `Español`,
	pt: `Português`,
};

/** For `<html lang>`. The Portuguese text is Brazilian. */
export const htmlLang: Record<Locale, string> = {
	en: `en`,
	es: `es`,
	pt: `pt-BR`,
};

export const isLocale = (value: unknown): value is Locale =>
	locales.includes(value as Locale);

/** The language in the address: /es and /pt, and English everywhere else. */
export const getLocale = (param: string | undefined): Locale =>
	isLocale(param) ? param : defaultLocale;

/** The address part of a language. English has none. */
export const localeParam = (locale: Locale) =>
	locale === defaultLocale ? undefined : locale;

/** Without "www." visitors get redirected here. */
export const siteUrl = `https://www.latamap.com`;

export const localeUrl = (locale: Locale) =>
	`${siteUrl}/${localeParam(locale) ?? ``}`;

const storageKey = `latamap-language`;

/** Remembers the language a visitor picked, so it wins over their browser's. */
export const rememberLocale = (locale: Locale) => {
	// Storage throws when the browser blocks it.
	try {
		localStorage.setItem(storageKey, locale);
	} catch {}
};

/**
 * Sends visitors of latamap.com/ to their language: the one they picked before,
 * or else the first one of their browser's that the site has. Links to a date or
 * country were shared by someone, so those stay in the language they came in.
 *
 * Runs in the browser before the page shows, because the CDN gives everyone the
 * same copy of a page and never looks at the browser's language.
 */
export const languageRedirectScript = `(function () {
	if (location.pathname !== "/") return;
	var search = new URLSearchParams(location.search);
	if (search.has("date") || search.has("country")) return;
	var locales = ${JSON.stringify(locales)};
	var locale;
	try {
		locale = localStorage.getItem("${storageKey}");
	} catch (e) {}
	if (locales.indexOf(locale) < 0) {
		var wanted = navigator.languages || [navigator.language];
		for (var i = 0; i < wanted.length && locales.indexOf(locale) < 0; i++) {
			locale = String(wanted[i]).slice(0, 2).toLowerCase();
		}
	}
	if (locales.indexOf(locale) > 0) {
		location.replace("/" + locale + location.search + location.hash);
	}
})();`;

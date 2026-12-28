import { type Locale as DateLocale, format } from "date-fns";
import { es } from "date-fns/locale/es";
import { ptBR } from "date-fns/locale/pt-BR";
import * as React from "react";
import { translateCountryCode, translateData } from "~/i18n/data";
import { translateEvent } from "~/i18n/events";
import { defaultLocale, type Locale } from "~/i18n/locale";
import { messages } from "~/i18n/messages";

const dateLocales: Record<Locale, DateLocale | undefined> = {
	en: undefined,
	es,
	pt: ptBR,
};

const dateFormats = {
	en: { long: `MMMM do, yyyy`, medium: `MMM do, yyyy`, short: `MMM d, yyyy` },
	es: {
		long: `d 'de' MMMM 'de' yyyy`,
		medium: `d MMM yyyy`,
		short: `d MMM yyyy`,
	},
	pt: {
		long: `d 'de' MMMM 'de' yyyy`,
		medium: `d MMM yyyy`,
		short: `d MMM yyyy`,
	},
};

const createI18n = (locale: Locale) => {
	const options = { locale: dateLocales[locale] };
	return {
		locale,
		m: messages[locale],
		/** A country, leader or party from the database, in this language. */
		data: (text: string) => translateData(text, locale),
		/** The short code a country has on the map. */
		countryCode: (code: string) => translateCountryCode(code, locale),
		event: (title: string, description: string) =>
			translateEvent(title, description, locale),
		date: (date: Date, style: keyof (typeof dateFormats)[Locale]) => {
			const text = format(date, dateFormats[locale][style], options);
			// Portuguese writes the first of the month as "1º de janeiro".
			return locale === `pt` ? text.replace(/^1 de /, `1º de `) : text;
		},
		/** Months and days as the date picker lists them. */
		month: (month: number) =>
			format(new Date(2000, month - 1, 1), `LLLL`, options),
		day: (day: number) =>
			locale === `en` ? format(new Date(2000, 0, day), `do`) : `${day}`,
	};
};

const i18n = {
	en: createI18n(`en`),
	es: createI18n(`es`),
	pt: createI18n(`pt`),
};

const LocaleContext = React.createContext<Locale>(defaultLocale);

export const LocaleProvider = LocaleContext.Provider;

export const useI18n = () => i18n[React.useContext(LocaleContext)];

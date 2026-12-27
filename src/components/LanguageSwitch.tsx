import { Link } from "@tanstack/react-router";
import clsx from "clsx";
import { useI18n } from "~/i18n";
import {
	htmlLang,
	localeNames,
	localeParam,
	locales,
	rememberLocale,
} from "~/i18n/locale";

/** Real links, so each language can be opened in a tab and found by search engines. */
export const LanguageSwitch = () => {
	const { locale, m } = useI18n();

	return (
		<nav aria-label={m.language}>
			<div className="my-2 text-xs leading-6 font-semibold text-gray-900">
				{m.language}
			</div>
			<div className="flex gap-2">
				{locales.map((x) => (
					<Link
						key={x}
						from="/{-$locale}/"
						to="/{-$locale}"
						params={{ locale: localeParam(x) }}
						search={(prev) => prev}
						hrefLang={htmlLang[x]}
						lang={htmlLang[x]}
						aria-current={x === locale ? `true` : undefined}
						onClick={() => rememberLocale(x)}
						className={clsx(
							x === locale
								? `border-blue-900 bg-blue-900 text-white`
								: `border-gray-400 bg-gray-200 text-gray-900 hover:bg-gray-300`,
							`flex-1 rounded-md border p-2 text-center text-sm font-medium transition duration-150 ease-in-out active:scale-95`,
						)}
					>
						{localeNames[x]}
					</Link>
				))}
			</div>
		</nav>
	);
};

import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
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

export const LanguageSwitch = () => {
	const { locale, m } = useI18n();

	return (
		<Menu as="div" className="relative">
			<MenuButton
				title={m.language}
				aria-label={`${m.language}: ${localeNames[locale]}`}
				className="flex h-10 w-7 items-center justify-center rounded-md text-sm font-semibold text-blue-900 uppercase duration-150 ease-in-out hover:bg-gray-200 active:scale-95 md:w-10 md:text-base"
			>
				{locale}
			</MenuButton>
			<MenuItems className="absolute top-full left-0 z-20 mt-1 w-12 rounded-md border border-gray-300 bg-white p-1 shadow-lg focus:outline-none">
				{locales.map((x) => (
					<MenuItem key={x}>
						<Link
							from="/{-$locale}/"
							to="/{-$locale}"
							params={{ locale: localeParam(x) }}
							search={(prev) => prev}
							hrefLang={htmlLang[x]}
							lang={htmlLang[x]}
							aria-label={localeNames[x]}
							aria-current={x === locale ? `true` : undefined}
							onClick={() => rememberLocale(x)}
							className={clsx(
								x === locale
									? `bg-blue-900 text-white`
									: `text-gray-900 data-focus:bg-gray-200`,
								`block rounded py-2 text-center text-sm font-semibold uppercase`,
							)}
						>
							{x}
						</Link>
					</MenuItem>
				))}
			</MenuItems>
		</Menu>
	);
};

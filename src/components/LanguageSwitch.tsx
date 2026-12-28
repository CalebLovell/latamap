import { Link } from "@tanstack/react-router";
import clsx from "clsx";
import * as React from "react";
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
	const [open, setOpen] = React.useState(false);
	const buttonRef = React.useRef<HTMLButtonElement>(null);
	const listRef = React.useRef<HTMLUListElement>(null);

	React.useEffect(() => {
		if (!open) return;
		const closeOutside = (e: PointerEvent) => {
			const target = e.target as Node;
			if (
				!buttonRef.current?.contains(target) &&
				!listRef.current?.contains(target)
			)
				setOpen(false);
		};
		const closeOnEscape = (e: KeyboardEvent) => {
			if (e.key !== "Escape") return;
			setOpen(false);
			buttonRef.current?.focus();
		};
		document.addEventListener("pointerdown", closeOutside);
		document.addEventListener("keydown", closeOnEscape);
		return () => {
			document.removeEventListener("pointerdown", closeOutside);
			document.removeEventListener("keydown", closeOnEscape);
		};
	}, [open]);

	return (
		<nav aria-label={m.language} className="relative">
			<button
				ref={buttonRef}
				type="button"
				title={m.language}
				aria-expanded={open}
				onClick={() => setOpen(!open)}
				className="flex h-10 w-7 items-center justify-center rounded-md text-sm font-semibold text-blue-900 uppercase duration-150 ease-in-out hover:bg-gray-200 active:scale-95 md:w-10 md:text-base"
			>
				<span className="sr-only">{`${m.language}: ${localeNames[locale]} `}</span>
				{locale}
			</button>
			{open ? (
				<ul
					ref={listRef}
					className="absolute top-full left-0 z-20 mt-1 w-12 rounded-md border border-gray-300 bg-white p-1 shadow-lg"
				>
					{locales.map((x) => (
						<li key={x}>
							<Link
								from="/{-$locale}/"
								to="/{-$locale}"
								params={{ locale: localeParam(x) }}
								search={(prev) => prev}
								hrefLang={htmlLang[x]}
								lang={htmlLang[x]}
								aria-current={x === locale ? `true` : undefined}
								onClick={() => {
									rememberLocale(x);
									setOpen(false);
								}}
								className={clsx(
									x === locale
										? `bg-blue-900 text-white`
										: `text-gray-900 hover:bg-gray-200`,
									`block rounded py-2 text-center text-sm font-semibold uppercase`,
								)}
							>
								<span className="sr-only">{`${localeNames[x]} `}</span>
								{x}
							</Link>
						</li>
					))}
				</ul>
			) : null}
		</nav>
	);
};

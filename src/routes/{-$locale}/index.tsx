import {
	createFileRoute,
	notFound,
	redirect,
	stripSearchParams,
} from "@tanstack/react-router";
import { SpeedInsights } from "@vercel/speed-insights/react";
import clsx from "clsx";
import { DataPanel } from "~/components/DataPanel";
import { DateModal } from "~/components/DateModal";
import { DisclaimerModal } from "~/components/DisclaimerModal";
import { EventList } from "~/components/EventList";
import { FeedbackButton } from "~/components/FeedbackButton";
import { FeedbackModal } from "~/components/FeedbackModal";
import { Header } from "~/components/Header";
import { Key } from "~/components/Key";
import { Latamap } from "~/components/Latamap";
import { Sidebar } from "~/components/Sidebar";
import { Timeline } from "~/components/Timeline";
import { UpdateCard } from "~/components/UpdateCard";
import { fetchData } from "~/data/fetchData";
import { countryNames } from "~/data/map";
import { LocaleProvider } from "~/i18n";
import {
	defaultLocale,
	getLocale,
	htmlLang,
	isLocale,
	locales,
	localeUrl,
} from "~/i18n/locale";
import { messages } from "~/i18n/messages";
import { formatDateParam } from "~/utils/date";

const searchDefaults = {
	menu: false,
	timeline: false,
	key: true,
	panel: true,
	dateModal: false,
	disclaimerModal: false,
	feedbackModal: false,
	scheme: "default" as const,
	country: "United States of America",
};

const ogLocales = { en: "en_US", es: "es_LA", pt: "pt_BR" };

export const Route = createFileRoute("/{-$locale}/")({
	beforeLoad: ({ params, search }) => {
		if (params.locale === undefined) return;
		if (!isLocale(params.locale)) throw notFound();
		// English has no address of its own
		if (params.locale === defaultLocale)
			throw redirect({
				to: "/{-$locale}",
				params: { locale: undefined },
				search,
			});
	},
	validateSearch: (search: Record<string, unknown>) => ({
		menu: search.menu === true,
		timeline: search.timeline === true,
		key: search.key !== false,
		panel: search.panel !== false,
		dateModal: search.dateModal === true,
		disclaimerModal: search.disclaimerModal === true,
		feedbackModal: search.feedbackModal === true,
		scheme: (search.scheme === "inverted" ? "inverted" : "default") as
			| "default"
			| "inverted",
		date:
			typeof search.date === "string"
				? search.date
				: formatDateParam(new Date()),
		country:
			typeof search.country === "string" && countryNames.has(search.country)
				? search.country
				: "United States of America",
	}),
	search: {
		middlewares: [
			stripSearchParams(searchDefaults),
			// "Today" is checked on each navigation, not once at load, so a tab or
			// server left running past midnight doesn't strip yesterday's date.
			({ search, next }) => {
				const result = next(search);
				if (result.date !== formatDateParam(new Date())) return result;
				const { date: _today, ...rest } = result;
				return rest as typeof result;
			},
		],
	},
	loader: () => fetchData(),
	head: ({ params }) => {
		const locale = getLocale(params.locale);
		const m = messages[locale];
		return {
			meta: [
				{ title: m.siteTitle },
				{ name: "description", content: m.siteDescription },
				{ property: "og:title", content: m.siteTitle },
				{ property: "og:description", content: m.siteDescription },
				{ property: "og:site_name", content: m.siteTitle },
				{ property: "og:url", content: localeUrl(locale) },
				{ property: "og:locale", content: ogLocales[locale] },
				{ name: "twitter:title", content: m.siteTitle },
				{ name: "twitter:description", content: m.siteDescription },
				{ name: "twitter:image:alt", content: m.screenshotAlt },
			],
			links: [
				{ rel: "canonical", href: localeUrl(locale) },
				...locales.map((x) => ({
					rel: "alternate",
					hrefLang: htmlLang[x],
					href: localeUrl(x),
				})),
				{
					rel: "alternate",
					hrefLang: "x-default",
					href: localeUrl(defaultLocale),
				},
			],
		};
	},
	// CDN-only cache: spares the DB on repeat hits while keeping data at most minutes old.
	headers: () => ({
		"Cache-Control":
			"public, max-age=0, s-maxage=60, stale-while-revalidate=300",
	}),
	component: App,
});

function App() {
	const { lastUpdated, mostRecentLeader } = Route.useLoaderData();
	const { menu } = Route.useSearch();
	const locale = getLocale(Route.useParams().locale);

	return (
		<LocaleProvider value={locale}>
			<div className="flex h-dvh flex-col items-center bg-radial-[at_bottom_right] from-red-100 via-orange-100 to-blue-100">
				<Header />
				<main
					className={clsx(
						// Centered, but never under the open menu.
						menu
							? `md:ml-[max(20rem,calc((100vw-48rem)/2))] md:w-[calc(100vw-20rem)]`
							: `md:ml-[max(0rem,calc((100vw-48rem)/2))] md:w-full`,
						`flex min-h-0 w-full max-w-3xl flex-1 flex-col items-center duration-500 ease-in-out md:self-start md:transition-[margin,width]`,
					)}
				>
					<div className="h-content relative w-full">
						<Latamap />
						<DataPanel />
						<Key />
					</div>
					<Timeline />
				</main>
				<EventList />
				<Sidebar
					lastUpdated={new Date(lastUpdated)}
					mostRecentLeader={mostRecentLeader}
				/>
			</div>
			<FeedbackButton />
			<UpdateCard />
			<DateModal />
			<DisclaimerModal />
			<FeedbackModal />
			<SpeedInsights />
		</LocaleProvider>
	);
}

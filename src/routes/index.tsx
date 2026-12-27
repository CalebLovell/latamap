import { createFileRoute, stripSearchParams } from "@tanstack/react-router";
import { SpeedInsights } from "@vercel/speed-insights/react";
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
import { formatDateParam, parseDateParam } from "~/utils/date";

export { formatDateParam, parseDateParam };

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

export const Route = createFileRoute("/")({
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
	// CDN-only cache: spares the DB on repeat hits while keeping data at most minutes old.
	headers: () => ({
		"Cache-Control":
			"public, max-age=0, s-maxage=60, stale-while-revalidate=300",
	}),
	component: App,
});

function App() {
	const { lastUpdated, mostRecentLeader } = Route.useLoaderData();

	return (
		<>
			<div className="flex h-dvh flex-col items-center bg-radial-[at_bottom_right] from-red-100 via-orange-100 to-blue-100">
				<Header />
				<main className="flex min-h-0 w-full max-w-3xl flex-1 flex-col items-center">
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
		</>
	);
}

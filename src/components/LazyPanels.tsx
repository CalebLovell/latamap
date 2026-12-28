import { getRouteApi } from "@tanstack/react-router";
import * as React from "react";
import type { Sidebar as SidebarType } from "~/components/Sidebar";

const route = getRouteApi("/{-$locale}/");

const load = {
	sidebar: () => import("~/components/Sidebar"),
	eventList: () => import("~/components/EventList"),
	dateModal: () => import("~/components/DateModal"),
	disclaimerModal: () => import("~/components/DisclaimerModal"),
	feedbackModal: () => import("~/components/FeedbackModal"),
};

const Sidebar = React.lazy(async () => ({
	default: (await load.sidebar()).Sidebar,
}));
const EventList = React.lazy(async () => ({
	default: (await load.eventList()).EventList,
}));
const DateModal = React.lazy(async () => ({
	default: (await load.dateModal()).DateModal,
}));
const DisclaimerModal = React.lazy(async () => ({
	default: (await load.disclaimerModal()).DisclaimerModal,
}));
const FeedbackModal = React.lazy(async () => ({
	default: (await load.feedbackModal()).FeedbackModal,
}));

/** Stays true once it has been, so a panel is still there to fade out when it closes. */
const useWasOpened = (open: boolean) => {
	const [wasOpened, setWasOpened] = React.useState(open);
	if (open && !wasOpened) setWasOpened(true);
	return wasOpened || open;
};

/**
 * Everything that starts closed. A visit only downloads it after the map is on
 * screen, which is most of what makes the page fast on a phone.
 */
export const LazyPanels = (
	sidebar: React.ComponentProps<typeof SidebarType>,
) => {
	const search = route.useSearch();
	const [startedWithTimeline] = React.useState(search.timeline);
	const menu = useWasOpened(search.menu);
	const timeline = useWasOpened(search.timeline);
	const dateModal = useWasOpened(search.dateModal);
	const disclaimerModal = useWasOpened(search.disclaimerModal);
	const feedbackModal = useWasOpened(search.feedbackModal);

	// Fetched ahead, so the first click on a button opens its panel at once
	React.useEffect(() => {
		const timer = setTimeout(() => {
			// Offline or blocked: opening the panel tries again
			for (const x of Object.values(load)) x().catch(() => {});
		}, 2000);
		return () => clearTimeout(timer);
	}, []);

	return (
		<React.Suspense>
			{timeline ? <EventList appear={!startedWithTimeline} /> : null}
			{menu ? <Sidebar {...sidebar} /> : null}
			{dateModal ? <DateModal /> : null}
			{disclaimerModal ? <DisclaimerModal /> : null}
			{feedbackModal ? <FeedbackModal /> : null}
		</React.Suspense>
	);
};

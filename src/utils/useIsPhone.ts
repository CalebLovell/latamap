import * as React from "react";

/** Below Tailwind's `md`. */
const phoneQuery = `(width < 48rem)`;

const subscribe = (onChange: () => void) => {
	const query = window.matchMedia(phoneQuery);
	query.addEventListener(`change`, onChange);
	return () => query.removeEventListener(`change`, onChange);
};

/** False on the server, which can't know the screen size. */
export const useIsPhone = () =>
	React.useSyncExternalStore(
		subscribe,
		() => window.matchMedia(phoneQuery).matches,
		() => false,
	);

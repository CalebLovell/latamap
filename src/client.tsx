// Must stay first so errors in the other imports are reported too
import "./instrument.client";
import * as Sentry from "@sentry/tanstackstart-react";
import { StartClient } from "@tanstack/react-start/client";
import { StrictMode, startTransition } from "react";
import { hydrateRoot } from "react-dom/client";

startTransition(() => {
	hydrateRoot(
		document,
		<StrictMode>
			<StartClient />
		</StrictMode>,
		{
			// The router's error boundaries catch rendering and loading errors, so
			// Sentry only hears about those through React. These replace React's own
			// logging, hence the console.error.
			onCaughtError: Sentry.reactErrorHandler((error) => console.error(error)),
			onUncaughtError: Sentry.reactErrorHandler((error) =>
				console.error(error),
			),
		},
	);
});

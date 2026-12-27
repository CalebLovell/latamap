import * as Sentry from "@sentry/tanstackstart-react";
import { sentryOptions } from "~/utils/sentry";

Sentry.init({
	...sentryOptions,
	// Ad blockers drop requests to sentry.io, so reports go through our own
	// server, which passes them on (see instrument.server.ts).
	tunnel: true,
	// Would send a request on every visit, not just on errors
	integrations: (defaults) =>
		defaults.filter(({ name }) => name !== "BrowserSession"),
});

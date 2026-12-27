// Sentry's Vite plugin finds this file by name and runs it when the server starts.
import * as Sentry from "@sentry/tanstackstart-react";
import { sentryOptions } from "~/utils/sentry";

Sentry.init({
	...sentryOptions,
	integrations: [Sentry.serveTunnelIntegration()],
});

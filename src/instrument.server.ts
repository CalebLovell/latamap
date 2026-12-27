// Sentry's Vite plugin finds this file by name and runs it when the server starts.
import * as Sentry from "@sentry/tanstackstart-react";
import { sentryOptions } from "~/utils/sentry";

Sentry.init({
	...sentryOptions,
	// Left to itself, the SDK answers tunnel requests before Vercel sees them, and
	// Vercel then waits for an answer until it times out. server.ts does it instead.
	integrations: [Sentry.serveTunnelIntegration({ intercept: false })],
});

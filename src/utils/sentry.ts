/**
 * Settings shared by the browser and the server. Without a DSN (local dev, CI)
 * nothing is sent. The values are filled in by `define` in vite.config.ts.
 */
export const sentryOptions = {
	dsn: import.meta.env.VITE_SENTRY_DSN,
	enabled: Boolean(import.meta.env.VITE_SENTRY_DSN),
	environment: import.meta.env.VITE_SENTRY_ENVIRONMENT,
	// Errors only: visitors' details and what they type into forms stay out.
	dataCollection: {
		userInfo: false,
		cookies: false,
		httpHeaders: false,
		httpBodies: [],
	},
};

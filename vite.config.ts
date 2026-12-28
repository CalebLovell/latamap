import { sentryTanstackStart } from "@sentry/tanstackstart-react/vite";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";

const securityHeaders = {
	// Nobody else may show the site inside their own page, which stops tricks that hide it behind other buttons.
	// Scripts aren't restricted, because the page has inline ones that change with the data
	"Content-Security-Policy":
		"frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'",
	"X-Content-Type-Options": "nosniff",
	"Referrer-Policy": "strict-origin-when-cross-origin",
	"Permissions-Policy":
		"browsing-topics=(), camera=(), geolocation=(), microphone=()",
};

const config = defineConfig({
	// enables the `~/` path alias
	resolve: { tsconfigPaths: true },
	// Sentry's Vercel integration sets SENTRY_DSN and the other SENTRY_* build
	// variables. The DSN is public: every visitor's browser gets it.
	define: {
		// Only errors are sent, so the rest of Sentry would slow the page down for nothing
		__SENTRY_TRACING__: false,
		__SENTRY_DEBUG__: false,
		"import.meta.env.VITE_SENTRY_DSN": JSON.stringify(
			process.env.SENTRY_DSN ?? "",
		),
		"import.meta.env.VITE_SENTRY_ENVIRONMENT": JSON.stringify(
			process.env.VERCEL_ENV ?? "development",
		),
	},
	plugins: [
		tailwindcss(),
		// No prerendering: the index loader returns live DB data, and a build-time
		// snapshot flashes stale values until the client refetches it.
		tanstackStart(),
		nitro({
			preset: "vercel",
			routeRules: {
				"/**": { headers: securityHeaders },
				// Give the file a new name if the font ever changes
				"/fonts/**": {
					headers: { "Cache-Control": "public, max-age=31536000, immutable" },
				},
			},
		}),
		viteReact(),
		// Uploads source maps so errors show real file names and lines
		sentryTanstackStart({
			telemetry: false,
			// A Sentry outage must not stop a deploy
			errorHandler: (error) => console.warn("[Sentry]", error.message),
		}),
	],
});

export default config;

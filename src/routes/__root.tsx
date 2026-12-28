import {
	createRootRoute,
	HeadContent,
	Scripts,
	useLocation,
} from "@tanstack/react-router";
import {
	ErrorPage,
	localeFromPath,
	NotFoundPage,
} from "~/components/MessagePage";
import { hideUpdateCardScript } from "~/components/UpdateCard";
import { htmlLang, languageRedirectScript, siteUrl } from "~/i18n/locale";
import { messages } from "~/i18n/messages";

import appCss from "../styles.css?url";

export const Route = createRootRoute({
	notFoundComponent: NotFoundPage,
	errorComponent: ErrorPage,
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{ name: "viewport", content: "width=device-width, initial-scale=1" },
			{ title: messages.en.siteTitle },
			{ property: "og:type", content: "website" },
			{
				property: "og:image",
				content: `${siteUrl}/og-image.png`,
			},
			{ property: "og:image:width", content: "1200" },
			{ property: "og:image:height", content: "630" },
			{ property: "og:image:type", content: "image/png" },
			{ name: "theme-color", content: "#f9fafb" },
			{ name: "twitter:card", content: "summary_large_image" },
			{ name: "twitter:site", content: "@Caleb__Lovell" },
			{
				name: "twitter:image",
				content: `${siteUrl}/og-image.png`,
			},
		],
		links: [
			{
				rel: "preload",
				href: "/fonts/inter.woff2",
				as: "font",
				type: "font/woff2",
				crossOrigin: "anonymous",
			},
			{ rel: "stylesheet", href: appCss },
			{ rel: "icon", href: "/favicon.ico", sizes: "32x32" },
			{
				rel: "apple-touch-icon",
				href: "/apple-touch-icon.png",
				sizes: "180x180",
			},
			{ rel: "manifest", href: "/manifest.json" },
		],
	}),
	shellComponent: RootDocument,
});

function RootDocument({ children }: { children: React.ReactNode }) {
	const locale = localeFromPath(useLocation().pathname);
	return (
		// The script below marks <html> before React starts
		<html lang={htmlLang[locale]} suppressHydrationWarning>
			<head>
				{/* First, so nobody sees the page in one language and then another */}
				<script
					// biome-ignore lint/security/noDangerouslySetInnerHtml: our own constant
					dangerouslySetInnerHTML={{ __html: languageRedirectScript }}
				/>
				<script
					// biome-ignore lint/security/noDangerouslySetInnerHtml: our own constant
					dangerouslySetInnerHTML={{ __html: hideUpdateCardScript }}
				/>
				<HeadContent />
			</head>
			<body>
				<script
					defer
					data-domain="latamap.com"
					src="https://plausible.io/js/script.tagged-events.js"
				/>
				{children}
				<Scripts />
			</body>
		</html>
	);
}

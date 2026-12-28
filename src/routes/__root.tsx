import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
	createRootRoute,
	HeadContent,
	Outlet,
	Scripts,
	useParams,
} from "@tanstack/react-router";
import { Toaster } from "sonner";
import { getLocale, htmlLang, languageRedirectScript } from "~/i18n/locale";
import { messages } from "~/i18n/messages";

const queryClient = new QueryClient();

import appCss from "../styles.css?url";

export const Route = createRootRoute({
	notFoundComponent: () => <p>{messages.en.pageNotFound}</p>,
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{ name: "viewport", content: "width=device-width, initial-scale=1" },
			{ title: messages.en.siteTitle },
			{ property: "og:type", content: "website" },
			{
				property: "og:image",
				content: "https://latamap.com/images/screenshot.png",
			},
			{ property: "og:image:width", content: "1200" },
			{ property: "og:image:height", content: "630" },
			{ property: "og:image:type", content: "image/png" },
			{ name: "twitter:card", content: "summary_large_image" },
			{ name: "twitter:site", content: "@CalebLovell" },
			{
				name: "twitter:image",
				content: "https://latamap.com/images/screenshot.png",
			},
		],
		links: [
			{ rel: "stylesheet", href: appCss },
			{ rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
			{
				rel: "icon",
				href: "/favicon-16x16.png",
				type: "image/png",
				sizes: "16x16",
			},
			{
				rel: "icon",
				href: "/favicon-32x32.png",
				type: "image/png",
				sizes: "32x32",
			},
			{
				rel: "apple-touch-icon",
				href: "/apple-touch-icon.png",
				sizes: "180x180",
			},
			{ rel: "manifest", href: "/manifest.json" },
		],
	}),
	shellComponent: RootDocument,
	component: RootComponent,
});

function RootComponent() {
	return (
		<QueryClientProvider client={queryClient}>
			<Outlet />
		</QueryClientProvider>
	);
}

function RootDocument({ children }: { children: React.ReactNode }) {
	const { locale } = useParams({ strict: false });
	return (
		<html lang={htmlLang[getLocale(locale)]}>
			<head>
				{/* First, so nobody sees the page in one language and then another */}
				<script
					// biome-ignore lint/security/noDangerouslySetInnerHtml: our own constant
					dangerouslySetInnerHTML={{ __html: languageRedirectScript }}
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
				<Toaster richColors position="bottom-center" />
				<Scripts />
			</body>
		</html>
	);
}

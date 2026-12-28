import { createFileRoute } from "@tanstack/react-router";
import { siteUrl } from "~/i18n/locale";

const VALID_FOR_MS = 1000 * 60 * 60 * 24 * 180;

/** Tells people who find a security problem where to report it. The format requires an expiry date, so it's made on request and never goes stale. */
export const Route = createFileRoute("/.well-known/security.txt")({
	server: {
		handlers: {
			GET: () =>
				new Response(
					[
						"Contact: https://www.caleblovell.com/contact",
						`Expires: ${new Date(Date.now() + VALID_FOR_MS).toISOString()}`,
						"Preferred-Languages: en, es, pt",
						`Canonical: ${siteUrl}/.well-known/security.txt`,
						"",
					].join("\n"),
					{
						headers: {
							"Content-Type": "text/plain; charset=utf-8",
							"Cache-Control": "public, s-maxage=86400",
						},
					},
				),
		},
	},
});

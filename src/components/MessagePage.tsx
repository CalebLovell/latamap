import { type ErrorComponentProps, useLocation } from "@tanstack/react-router";
import { getLocale, localeParam } from "~/i18n/locale";
import { messages } from "~/i18n/messages";

/** The language an address starts with. These pages also show for addresses that no route matches. */
export const localeFromPath = (pathname: string) =>
	getLocale(pathname.split("/")[1]);

const buttonClass = `rounded-md px-4 py-2 text-sm font-medium transition duration-150 ease-in-out active:scale-95`;

const MessagePage = ({
	title,
	text,
	onRetry,
}: {
	title: string;
	text: string;
	onRetry?: () => void;
}) => {
	const locale = localeFromPath(useLocation().pathname);
	const m = messages[locale];

	return (
		<div className="flex h-dvh flex-col bg-radial-[at_bottom_right] from-red-100 via-orange-100 to-blue-100">
			<div className="h-0.5 w-full flex-none bg-linear-to-r from-blue-400 via-orange-400 to-red-400" />
			<main className="m-auto flex max-w-md flex-col items-center p-6 text-center text-gray-900">
				<img src="/icon-192.png" alt="" className="h-24 w-24" />
				<h1 className="mt-6 text-2xl font-bold">{title}</h1>
				<p className="mt-2 text-gray-700">{text}</p>
				<div className="mt-6 flex gap-3">
					{onRetry ? (
						<button
							type="button"
							onClick={onRetry}
							className={`${buttonClass} bg-white text-blue-900 ring-1 ring-gray-300 ring-inset hover:bg-gray-50`}
						>
							{m.tryAgain}
						</button>
					) : null}
					{/* A full page load, which also gets past whatever broke */}
					<a
						href={`/${localeParam(locale) ?? ``}`}
						className={`${buttonClass} bg-blue-900 text-white hover:bg-blue-800`}
					>
						{m.goToMap}
					</a>
				</div>
			</main>
		</div>
	);
};

export const NotFoundPage = () => {
	const m = messages[localeFromPath(useLocation().pathname)];
	return <MessagePage title={m.pageNotFound} text={m.pageNotFoundText} />;
};

export const ErrorPage = (_: ErrorComponentProps) => {
	const m = messages[localeFromPath(useLocation().pathname)];
	return (
		<MessagePage
			title={m.errorTitle}
			text={m.errorText}
			onRetry={() => window.location.reload()}
		/>
	);
};

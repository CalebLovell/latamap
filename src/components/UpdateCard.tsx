import { XMarkIcon } from "@heroicons/react/24/solid";
import { getRouteApi, useNavigate } from "@tanstack/react-router";
import * as React from "react";

const route = getRouteApi("/");

/** Change this for the next announcement, so people who closed this one see it. */
export const updateCardKey = `latamap-update-closed-2026-12`;

// Storage throws when the browser blocks it. The card then comes back on each visit.
const wasClosed = () => {
	try {
		return localStorage.getItem(updateCardKey) !== null;
	} catch {
		return false;
	}
};

const rememberClosed = () => {
	try {
		localStorage.setItem(updateCardKey, `true`);
	} catch {}
};

export const UpdateCard = () => {
	const { timeline } = route.useSearch();
	const navigate = useNavigate();
	// Closed until mounted: the server can't know whether this visitor closed it.
	const [open, setOpen] = React.useState(false);
	React.useEffect(() => setOpen(!wasClosed()), []);

	if (!open || timeline) return null;

	return (
		<section
			aria-labelledby="update-card-title"
			className="fixed inset-x-2 bottom-32 z-20 rounded-lg border border-gray-300 bg-white p-3 text-sm text-gray-900 shadow-lg sm:right-4 sm:left-auto sm:w-72 xl:bottom-4"
		>
			<div className="flex items-start justify-between gap-2">
				<h2 id="update-card-title" className="font-semibold">
					The map just got a big update
				</h2>
				<button
					type="button"
					title="Close"
					onClick={() => {
						rememberClosed();
						setOpen(false);
					}}
					className="-m-1.5 rounded-md p-1.5 text-blue-900 transition duration-150 ease-in-out hover:bg-gray-200 active:scale-95"
				>
					<XMarkIcon className="h-5 w-5" aria-hidden="true" />
				</button>
			</div>
			<p className="mt-1 text-gray-700">
				Leaders now have sources you can click, and the map goes further into
				political history. See something wrong? Let me know.
			</p>
			<div className="mt-3 flex gap-2">
				<button
					type="button"
					onClick={() =>
						navigate({
							from: "/",
							search: (prev) => ({ ...prev, feedbackModal: true }),
						})
					}
					className="rounded-md bg-blue-900 px-3 py-1.5 text-xs font-medium text-white transition duration-150 ease-in-out hover:bg-blue-800 active:scale-95"
				>
					Send Feedback
				</button>
				<button
					type="button"
					onClick={() =>
						navigate({
							from: "/",
							search: (prev) => ({ ...prev, disclaimerModal: true }),
						})
					}
					className="rounded-md px-3 py-1.5 text-xs font-medium text-blue-900 ring-1 ring-gray-300 transition duration-150 ease-in-out ring-inset hover:bg-gray-50 active:scale-95"
				>
					How it works
				</button>
			</div>
		</section>
	);
};

import {
	ArrowLeftCircleIcon,
	ArrowRightCircleIcon,
	Bars3BottomLeftIcon,
	CalendarIcon,
} from "@heroicons/react/24/solid";
import { getRouteApi, useNavigate } from "@tanstack/react-router";
import { useI18n } from "~/i18n";
import { parseDateParam } from "~/utils/date";

const route = getRouteApi("/{-$locale}/");

export const Header = () => {
	const i18n = useI18n();
	const { m } = i18n;
	const { timeline, date: dateParam } = route.useSearch();
	const navigate = useNavigate();
	const date = parseDateParam(dateParam);

	return (
		<>
			<header className="flex h-12 w-full items-center justify-center bg-gray-50 p-2">
				<div className="flex w-full max-w-3xl items-center justify-between">
					<button
						title={m.openMenu}
						type="button"
						className="flex transform rounded-md p-2 font-bold text-gray-900 duration-150 ease-in-out hover:bg-gray-200 active:scale-95"
						onClick={() =>
							navigate({
								from: "/{-$locale}/",
								search: (prev) => ({ ...prev, menu: true }),
							})
						}
					>
						<Bars3BottomLeftIcon className="h-6 w-6 text-blue-900" />
						<p className="ml-2 hidden font-semibold md:block">{m.menu}</p>
					</button>
					<div className="flex items-center">
						<button
							title={m.pickNewDate}
							type="button"
							className="rounded-md p-2 text-blue-900 duration-150 ease-in-out hover:bg-gray-200 active:scale-95"
							onClick={() =>
								navigate({
									from: "/{-$locale}/",
									search: (prev) => ({ ...prev, dateModal: true }),
								})
							}
						>
							<CalendarIcon className="h-6 w-6" />
						</button>
						<h1 className="text-center text-base font-bold text-gray-900 sm:text-xl">
							{i18n.date(date, `long`)}
						</h1>
					</div>
					<div className="flex">
						<button
							title={m.openTimeline}
							type="button"
							className="plausible-event-name=Events flex rounded-md p-2 text-gray-900 transition duration-150 ease-in-out hover:bg-gray-200 active:scale-95"
							onClick={() =>
								navigate({
									from: "/{-$locale}/",
									search: (prev) => ({
										...prev,
										timeline: !prev.timeline,
									}),
								})
							}
						>
							<p className="mr-2 hidden font-semibold md:block">{m.timeline}</p>
							{timeline ? (
								<ArrowRightCircleIcon className="h-6 w-6 text-blue-900" />
							) : (
								<ArrowLeftCircleIcon className="h-6 w-6 text-blue-900" />
							)}
						</button>
					</div>
				</div>
			</header>
			<div className="h-0.5 w-full bg-linear-to-r from-blue-400 via-orange-400 to-red-400" />
		</>
	);
};

import {
	ArrowTopRightOnSquareIcon,
	BuildingLibraryIcon,
	CalendarDaysIcon,
	ScaleIcon,
	UserCircleIcon,
	UserGroupIcon,
} from "@heroicons/react/24/solid";
import { getRouteApi, useNavigate } from "@tanstack/react-router";
import { format } from "date-fns";
import {
	type ComponentProps,
	type ComponentType,
	type ReactNode,
	useRef,
} from "react";
import Draggable from "react-draggable";
import {
	getGovernment,
	getLeadersByDate,
	getSource,
	leaningLabels,
	leanings,
} from "~/data/types";
import { formatDateParam, parseDateParam } from "~/routes/index";
import { toCalendarDate, toDateKey } from "~/utils/date";

const route = getRouteApi("/");

/** Icon link to where a value comes from. Renders nothing for values without a source page. */
const SourceLink = ({
	source,
	url,
}: {
	source: string;
	url: string | null;
}) => {
	const { shortName, url: fallbackUrl } = getSource(source);
	const href = url ?? fallbackUrl;
	if (!href) return null;
	const label = `Source: ${shortName}`;
	return (
		<a
			href={href}
			target="_blank"
			rel="noreferrer"
			title={label}
			aria-label={`${label}, opens in a new tab`}
			className="relative flex h-4 flex-none items-center text-gray-600 before:absolute before:-inset-x-2 before:-inset-y-1 hover:text-blue-900 md:h-5"
		>
			<ArrowTopRightOnSquareIcon className="h-3.5 w-3.5" aria-hidden="true" />
		</a>
	);
};

/** One line of the panel: icon, value, and a source link if the value has one. */
const Row = ({
	icon: Icon,
	label,
	className = `text-gray-800`,
	source,
	children,
}: {
	icon: ComponentType<ComponentProps<"svg">>;
	label: string;
	className?: string;
	source?: ComponentProps<typeof SourceLink>;
	children: ReactNode;
}) => (
	<div className="flex w-full flex-none items-start gap-x-1.5">
		<dt className="flex h-4 flex-none items-center md:h-5">
			<span className="sr-only">{label}</span>
			<Icon className="h-4 w-4 text-gray-600" aria-hidden="true" />
		</dt>
		<dd
			className={`flex min-w-0 flex-1 items-start justify-between gap-x-1 text-xs leading-4 md:text-sm md:leading-5 ${className}`}
		>
			<span className="min-w-0 break-words">{children}</span>
			{source ? <SourceLink {...source} /> : null}
		</dd>
	</div>
);

const formatDate = (date: Date | null | undefined) =>
	date ? format(toCalendarDate(date), `MMM d, yyyy`) : undefined;

export const DataPanel = () => {
	const nodeRef = useRef<HTMLDivElement>(null);
	const {
		panel,
		date: dateParam,
		country: selectedCountry,
	} = route.useSearch();
	const navigate = useNavigate();
	const { leaders, regimePeriods } = route.useLoaderData();
	const date = parseDateParam(dateParam);
	const leadersByDate = getLeadersByDate(leaders, date);
	const leader = leadersByDate?.find((x) => x.Country.name === selectedCountry);
	const government = getGovernment(
		regimePeriods,
		selectedCountry,
		date,
		leader,
	);

	// A colony's leaning is that it was a colony, so both lines share a source.
	const leaningSource =
		leader?.leaning === leanings.COLONIAL
			? government.source
			: leader && {
					source: leader.leaningSource,
					url: leader.leaningSourceUrl,
				};

	const country = selectedCountry ? selectedCountry : `Select a Country`;
	const name = leader?.name ? leader?.name : `-`;
	const party = leader?.party ? leader?.party : `-`;
	const leaning =
		leader?.leaning != null
			? leaningLabels[leader.leaning as keyof typeof leaningLabels]
			: `-`;
	const endOfTerm =
		leader?.leftOffice === null ? `Current` : formatDate(leader?.leftOffice);

	const clearData = () => {
		navigate({
			from: "/",
			search: (prev) => ({
				...prev,
				country: "United States of America",
				date: formatDateParam(new Date()),
			}),
		});
	};

	if (!panel) return null;
	return (
		<Draggable
			nodeRef={nodeRef}
			bounds="parent"
			defaultClassNameDragged="cursor-grab"
			defaultClassNameDragging="cursor-grabbing"
			cancel="button, a"
		>
			<div
				ref={nodeRef}
				className="absolute top-2 right-2 w-40 rounded-lg border border-gray-300 bg-white md:top-8 md:right-8 md:w-60"
			>
				<dl className="flex flex-col">
					<div className="relative flex-auto p-1 md:p-2">
						<dt className="text-center text-xs leading-tight font-semibold text-gray-900 md:text-base">
							{country}
						</dt>
					</div>

					{leader?.name ? (
						<>
							<div className="space-y-1.5 border-y border-gray-300 p-1.5 md:p-2">
								<Row
									icon={UserCircleIcon}
									label="Leader"
									className="font-medium text-gray-900"
								>
									{name}
								</Row>
								<Row
									icon={CalendarDaysIcon}
									label="Time in Office"
									className="text-gray-500 italic"
								>
									<time
										dateTime={
											leader.tookOffice
												? toDateKey(leader.tookOffice)
												: undefined
										}
									>
										{/* Breaks between the two dates, never inside one. */}
										<span className="whitespace-nowrap">
											{formatDate(leader.tookOffice)} -
										</span>{" "}
										<span className="whitespace-nowrap">{endOfTerm}</span>
									</time>
								</Row>
								<Row icon={UserGroupIcon} label="Political Party">
									{party}
								</Row>
								<Row
									icon={ScaleIcon}
									label="Political Leaning"
									source={leaningSource}
								>
									{leaning}
								</Row>
								<Row
									icon={BuildingLibraryIcon}
									label="Regime Type"
									source={government.source}
								>
									{government.label}
								</Row>
							</div>

							<div className="relative flex-auto p-1 md:p-2">
								<button
									type="button"
									onClick={clearData}
									className="w-full rounded-md bg-white px-2.5 py-1 text-xs font-semibold text-gray-900 shadow-sm ring-1 ring-gray-300 ring-inset hover:bg-gray-50 active:scale-95"
								>
									Clear
								</button>
							</div>
						</>
					) : null}
				</dl>
			</div>
		</Draggable>
	);
};

import {
	Dialog,
	DialogPanel,
	DialogTitle,
	Transition,
	TransitionChild,
} from "@headlessui/react";
import { getRouteApi, useNavigate } from "@tanstack/react-router";
import { format } from "date-fns";
import * as React from "react";
import { SelectMenu } from "~/components/SelectMenu";
import { formatDateParam, parseDateParam } from "~/routes/index";

const route = getRouteApi("/");

export const DateModal = () => {
	const { dateModal, date: dateParam } = route.useSearch();
	const { leaders } = route.useLoaderData();
	const navigate = useNavigate();
	const date = parseDateParam(dateParam);
	const maxYear = React.useMemo(
		() =>
			leaders.reduce((max, l) => {
				const y = new Date(l.tookOffice).getUTCFullYear();
				return y > max ? y : max;
			}, 1789),
		[leaders],
	);
	const years = React.useMemo(
		() =>
			Array.from({ length: maxYear - 1789 + 1 }, (_, i) => ({
				id: i + 1789,
				name: i + 1789,
			})),
		[maxYear],
	);

	const setDate = React.useCallback(
		(d: Date) =>
			navigate({
				from: "/",
				search: (prev) => ({ ...prev, date: formatDateParam(d) }),
			}),
		[navigate],
	);

	const year = years.find((y) => y.id === date.getFullYear());
	const setYear = React.useCallback(
		(y: { id: number; name: string | number }) => {
			const maxDay = new Date(y.id, date.getMonth() + 1, 0).getDate();
			const clampedDay = Math.min(date.getDate(), maxDay);
			setDate(new Date(y.id, date.getMonth(), clampedDay));
		},
		[date, setDate],
	);

	const month = months.find((m) => m.id === date.getMonth() + 1);
	const setMonth = React.useCallback(
		(m: { id: number; name: string | number }) => {
			const maxDay = new Date(date.getFullYear(), m.id, 0).getDate();
			const clampedDay = Math.min(date.getDate(), maxDay);
			setDate(new Date(date.getFullYear(), m.id - 1, clampedDay));
		},
		[date, setDate],
	);

	const daysInMonth = new Date(
		date.getFullYear(),
		date.getMonth() + 1,
		0,
	).getDate();
	const filteredDays = days.slice(0, daysInMonth);

	const day = filteredDays.find((d) => d.id === date.getDate());
	const setDay = React.useCallback(
		(d: { id: number; name: string | number }) => {
			setDate(new Date(date.getFullYear(), date.getMonth(), d.id));
		},
		[date, setDate],
	);

	const formatDate = (d: Date | undefined) =>
		d ? format(new Date(d), `MMMM do, yyyy`) : undefined;

	return (
		<Transition appear show={dateModal}>
			<Dialog
				onClose={() =>
					navigate({
						from: "/",
						search: (prev) => ({ ...prev, dateModal: false }),
					})
				}
				className="fixed top-0 left-0 z-40 h-full w-full overflow-y-auto overflow-x-hidden text-gray-800"
			>
				<TransitionChild
					as="div"
					enter="ease-out duration-300"
					enterFrom="opacity-0"
					enterTo="opacity-100"
					leave="ease-in duration-200"
					leaveFrom="opacity-100"
					leaveTo="opacity-0"
					className="fixed inset-0 bg-black/75"
					aria-hidden="true"
				/>

				<TransitionChild
					as="div"
					enter="ease-out duration-300"
					enterFrom="opacity-0 scale-95"
					enterTo="opacity-100 scale-100"
					leave="ease-in duration-200"
					leaveFrom="opacity-100 scale-100"
					leaveTo="opacity-0 scale-95"
					className="relative mx-auto flex h-full w-full max-w-xl items-center px-2 py-14"
				>
					<DialogPanel className="relative flex max-h-full w-full flex-col overflow-hidden rounded border-none bg-gray-100">
						<div className="flex shrink-0 items-center justify-center rounded-t border-gray-300 border-b p-4">
							<DialogTitle className="text-center font-bold text-2xl">
								{formatDate(date)}
							</DialogTitle>
						</div>
						<div className="relative flex-auto space-y-4 overflow-y-auto p-4">
							<SelectMenu
								values={years}
								title="Select a Year"
								selected={year ?? years[0]}
								setSelected={setYear}
							/>
							<SelectMenu
								values={months}
								title="Select a Month"
								selected={month ?? months[0]}
								setSelected={setMonth}
							/>
							<SelectMenu
								values={filteredDays}
								title="Select a Day"
								selected={day ?? filteredDays[0]}
								setSelected={setDay}
							/>
						</div>
						<div className="flex shrink-0 items-center justify-between gap-4 rounded-b border-gray-300 border-t p-4">
							<div className="flex items-center justify-center space-x-2">
								<p className="font-semibold text-gray-900 text-sm">
									Pick any date between 1789 and today!
								</p>
							</div>
							<button
								type="button"
								onClick={() =>
									navigate({
										from: "/",
										search: (prev) => ({ ...prev, dateModal: false }),
									})
								}
								className="flex items-center rounded bg-gray-800 px-6 py-2.5 font-medium text-white text-xs uppercase leading-tight transition duration-150 ease-in-out hover:scale-105 hover:bg-gray-900 focus:border-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-800 focus:ring-offset-2 active:bg-gray-800"
							>
								Close
							</button>
						</div>
					</DialogPanel>
				</TransitionChild>
			</Dialog>
		</Transition>
	);
};

const months: { id: number; name: string | number }[] = [
	{ id: 1, name: `January` },
	{ id: 2, name: `February` },
	{ id: 3, name: `March` },
	{ id: 4, name: `April` },
	{ id: 5, name: `May` },
	{ id: 6, name: `June` },
	{ id: 7, name: `July` },
	{ id: 8, name: `August` },
	{ id: 9, name: `September` },
	{ id: 10, name: `October` },
	{ id: 11, name: `November` },
	{ id: 12, name: `December` },
];

const days = [
	{ id: 1, name: `1st` },
	{ id: 2, name: `2nd` },
	{ id: 3, name: `3rd` },
	{ id: 4, name: `4th` },
	{ id: 5, name: `5th` },
	{ id: 6, name: `6th` },
	{ id: 7, name: `7th` },
	{ id: 8, name: `8th` },
	{ id: 9, name: `9th` },
	{ id: 10, name: `10th` },
	{ id: 11, name: `11th` },
	{ id: 12, name: `12th` },
	{ id: 13, name: `13th` },
	{ id: 14, name: `14th` },
	{ id: 15, name: `15th` },
	{ id: 16, name: `16th` },
	{ id: 17, name: `17th` },
	{ id: 18, name: `18th` },
	{ id: 19, name: `19th` },
	{ id: 20, name: `20th` },
	{ id: 21, name: `21st` },
	{ id: 22, name: `22nd` },
	{ id: 23, name: `23rd` },
	{ id: 24, name: `24th` },
	{ id: 25, name: `25th` },
	{ id: 26, name: `26th` },
	{ id: 27, name: `27th` },
	{ id: 28, name: `28th` },
	{ id: 29, name: `29th` },
	{ id: 30, name: `30th` },
	{ id: 31, name: `31st` },
];

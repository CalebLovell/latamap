import {
	Dialog,
	DialogPanel,
	DialogTitle,
	Transition,
	TransitionChild,
} from "@headlessui/react";
import { getRouteApi, useNavigate } from "@tanstack/react-router";
import * as React from "react";
import { SelectMenu } from "~/components/SelectMenu";
import { useI18n } from "~/i18n";
import { formatDateParam, parseDateParam } from "~/utils/date";

const route = getRouteApi("/{-$locale}/");

export const DateModal = () => {
	const i18n = useI18n();
	const { m } = i18n;
	const { dateModal, date: dateParam } = route.useSearch();
	const { leaders } = route.useLoaderData();
	const navigate = useNavigate();
	const date = parseDateParam(dateParam);
	const maxYear = React.useMemo(
		() =>
			leaders.reduce((max, l) => {
				const y = new Date(l.tookOffice).getUTCFullYear();
				return Math.max(y, max);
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
				from: "/{-$locale}/",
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

	const months = Array.from({ length: 12 }, (_, i) => ({
		id: i + 1,
		name: i18n.month(i + 1),
	}));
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
	const filteredDays = Array.from({ length: daysInMonth }, (_, i) => ({
		id: i + 1,
		name: i18n.day(i + 1),
	}));

	const day = filteredDays.find((d) => d.id === date.getDate());
	const setDay = React.useCallback(
		(d: { id: number; name: string | number }) => {
			setDate(new Date(date.getFullYear(), date.getMonth(), d.id));
		},
		[date, setDate],
	);

	return (
		<Transition appear show={dateModal}>
			<Dialog
				onClose={() =>
					navigate({
						from: "/{-$locale}/",
						search: (prev) => ({ ...prev, dateModal: false }),
					})
				}
				className="fixed top-0 left-0 z-40 h-full w-full overflow-x-hidden overflow-y-auto text-gray-800"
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
						<div className="flex shrink-0 items-center justify-center rounded-t border-b border-gray-300 p-4">
							<DialogTitle className="text-center text-2xl font-bold">
								{i18n.date(date, `long`)}
							</DialogTitle>
						</div>
						<div className="relative flex-auto space-y-4 overflow-y-auto p-4">
							<SelectMenu
								values={years}
								title={m.selectYear}
								selected={year ?? years[0]}
								setSelected={setYear}
							/>
							<SelectMenu
								values={months}
								title={m.selectMonth}
								selected={month ?? months[0]}
								setSelected={setMonth}
							/>
							<SelectMenu
								values={filteredDays}
								title={m.selectDay}
								selected={day ?? filteredDays[0]}
								setSelected={setDay}
							/>
						</div>
						<div className="flex shrink-0 items-center justify-between gap-4 rounded-b border-t border-gray-300 p-4">
							<div className="flex items-center justify-center space-x-2">
								<p className="text-sm font-semibold text-gray-900">
									{m.dateRange}
								</p>
							</div>
							<button
								type="button"
								onClick={() =>
									navigate({
										from: "/{-$locale}/",
										search: (prev) => ({ ...prev, dateModal: false }),
									})
								}
								className="flex items-center rounded bg-blue-900 px-6 py-2.5 text-xs leading-tight font-medium text-white uppercase transition duration-150 ease-in-out hover:scale-105 hover:bg-blue-800 focus:border-blue-900 focus:ring-2 focus:ring-blue-900 focus:ring-offset-2 focus:outline-none active:bg-blue-950"
							>
								{m.close}
							</button>
						</div>
					</DialogPanel>
				</TransitionChild>
			</Dialog>
		</Transition>
	);
};

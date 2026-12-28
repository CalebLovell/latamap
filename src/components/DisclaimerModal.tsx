import {
	Description,
	Dialog,
	DialogPanel,
	DialogTitle,
	Transition,
	TransitionChild,
} from "@headlessui/react";
import {
	EnvelopeIcon,
	ExclamationTriangleIcon,
	LightBulbIcon,
} from "@heroicons/react/24/solid";
import { getRouteApi, useNavigate } from "@tanstack/react-router";
import { useI18n } from "~/i18n";

const route = getRouteApi("/{-$locale}/");

export const DisclaimerModal = () => {
	const { m } = useI18n();
	const { disclaimerModal } = route.useSearch();
	const navigate = useNavigate();

	return (
		<Transition appear show={disclaimerModal}>
			<Dialog
				onClose={() =>
					navigate({
						from: "/{-$locale}/",
						search: (prev) => ({ ...prev, disclaimerModal: false }),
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
					className="relative mx-auto flex h-full w-full max-w-3xl items-center px-2 py-14"
				>
					<DialogPanel className="relative flex max-h-full w-full flex-col overflow-hidden rounded border-none bg-gray-100">
						<div className="flex shrink-0 items-center justify-between rounded-t border-b border-gray-300 p-4">
							<DialogTitle className="text-2xl font-bold">
								{m.mapExplanation}
							</DialogTitle>
						</div>
						<div className="relative flex-auto overflow-y-auto p-4">
							<div className="mb-2 flex items-center">
								<ExclamationTriangleIcon className="mr-2 h-5 w-5 text-red-700" />
								<DialogTitle as="h3" className="text-xl font-semibold">
									{m.disclaimer}
								</DialogTitle>
							</div>
							{m.disclaimerText.map((text) => (
								<Description key={text} className="mb-2">
									{text}
								</Description>
							))}
							<div className="mb-2 flex items-center">
								<LightBulbIcon className="mr-2 h-5 w-5 text-orange-400" />
								<DialogTitle as="h3" className="text-xl font-semibold">
									{m.methodology}
								</DialogTitle>
							</div>
							{m.methodologyText.map((text) => (
								<Description key={text} className="mb-2">
									{text}
								</Description>
							))}
							<div className="mb-2 flex items-center">
								<EnvelopeIcon className="mr-2 h-5 w-5 text-blue-600" />
								<DialogTitle as="h3" className="text-xl font-semibold">
									{m.contactMe}
								</DialogTitle>
							</div>
							<Description className="mb-2">
								{m.contactText}
								{` `}
								<button
									type="button"
									onClick={() =>
										navigate({
											from: "/{-$locale}/",
											search: (prev) => ({
												...prev,
												disclaimerModal: false,
												feedbackModal: true,
											}),
										})
									}
									className="cursor-pointer font-medium text-blue-900 underline hover:text-blue-700"
								>
									{m.contactLink}
								</button>
								.
							</Description>
						</div>
						<div className="flex shrink-0 flex-wrap items-center justify-end rounded-b border-t border-gray-300 p-4">
							<button
								type="button"
								onClick={() =>
									navigate({
										from: "/{-$locale}/",
										search: (prev) => ({ ...prev, disclaimerModal: false }),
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

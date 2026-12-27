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
import { Fragment } from "react";
import { sources } from "~/data/types";

const route = getRouteApi("/");

const leaningSources = [
	sources.huberStephens,
	sources.wiesehomeier,
	sources.kas,
	sources.herre,
	sources.brambor,
	sources.dpi,
	sources.bti,
	sources.cidob,
	sources.encyclopedia,
	sources.newWorld,
	sources.wikipedia,
];
const governmentSources = [sources.lied, sources.vdem];

const SourceLinks = ({
	items,
}: {
	items: readonly { name: string; shortName: string; url: string }[];
}) =>
	items.map(({ name, shortName, url }, i) => (
		<Fragment key={url}>
			{i > 0 ? ", " : null}
			<a
				className="font-medium text-blue-900 underline hover:text-blue-700"
				href={url}
				title={name}
				target="_blank"
				rel="noreferrer"
			>
				{shortName}
			</a>
		</Fragment>
	));

export const DisclaimerModal = () => {
	const { disclaimerModal } = route.useSearch();
	const navigate = useNavigate();

	return (
		<Transition appear show={disclaimerModal}>
			<Dialog
				onClose={() =>
					navigate({
						from: "/",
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
								Map Explanation
							</DialogTitle>
						</div>
						<div className="relative flex-auto overflow-y-auto p-4">
							<div className="mb-2 flex items-center">
								<ExclamationTriangleIcon className="mr-2 h-5 w-5 text-red-700" />
								<DialogTitle as="h3" className="text-xl font-semibold">
									Disclaimer
								</DialogTitle>
							</div>
							<Description className="mb-2">
								This is meant to be a fun, quick way to visualize the political
								history of Latin America. Reducing every president and political
								party to a single left-right axis is inherently oversimplistic
								and highly subjective.
							</Description>
							<Description className="mb-2">
								Leaders&#39; names, parties and dates come mostly from
								Wikipedia. Their political leanings come from published datasets
								where possible, and otherwise from Wikipedia and other reference
								pages. Government types come mostly from the LIED and V-Dem
								datasets. When no source gave a clear answer, I tried my best to
								approximate the closest position based on their policies, stated
								ideology, and political affiliations. The link icons in the data
								panel open the source behind each rating.
							</Description>
							<Description className="mb-2">
								Political leaning: <SourceLinks items={leaningSources} />.
								Government type: <SourceLinks items={governmentSources} />.
							</Description>
							<div className="mb-2 flex items-center">
								<LightBulbIcon className="mr-2 h-5 w-5 text-orange-400" />
								<DialogTitle as="h3" className="text-xl font-semibold">
									Methodology
								</DialogTitle>
							</div>
							<Description className="mb-2">
								&#34;Colonial&#34; means the country was a colony with no leader
								of its own to rate. &#34;No Data&#34; means I found nothing
								reliable enough to base a rating on.
							</Description>
							<Description className="mb-2">
								To be clear, this gets harder and more absurd the farther back
								in time you go. The oldest political parties have often switched
								ideologies and priorities significantly throughout their
								history, and whatever the left-right spectrum roughly represents
								today is only vaguely applicable to the political stances of the
								1800s.
							</Description>
							<Description className="mb-2">
								In short, please do not take this map as any sort of
								authoritative reference, because the whole concept itself is
								inherently flawed! I made it to be a quick reference and fun
								visualization, nothing more.
							</Description>
							<div className="mb-2 flex items-center">
								<EnvelopeIcon className="mr-2 h-5 w-5 text-blue-600" />
								<DialogTitle as="h3" className="text-xl font-semibold">
									Contact Me
								</DialogTitle>
							</div>
							<Description className="mb-2">
								If you notice any errors in the data or any other bugs, or just
								have a comment, I would love to hear from you! You can contact
								me{` `}
								<a
									className="font-medium text-blue-900 underline hover:text-blue-700"
									href="https://www.caleblovell.com/contact"
									target="_blank"
									rel="noreferrer"
								>
									through my website
								</a>
								, or on my social media listed below.
							</Description>
						</div>
						<div className="flex shrink-0 flex-wrap items-center justify-end rounded-b border-t border-gray-300 p-4">
							<button
								type="button"
								onClick={() =>
									navigate({
										from: "/",
										search: (prev) => ({ ...prev, disclaimerModal: false }),
									})
								}
								className="flex items-center rounded bg-blue-900 px-6 py-2.5 text-xs leading-tight font-medium text-white uppercase transition duration-150 ease-in-out hover:scale-105 hover:bg-blue-800 focus:border-blue-900 focus:ring-2 focus:ring-blue-900 focus:ring-offset-2 focus:outline-none active:bg-blue-950"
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

import {
	Description,
	Dialog,
	DialogPanel,
	DialogTitle,
	Transition,
	TransitionChild,
} from "@headlessui/react";
import { getRouteApi, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Toaster, toast } from "sonner";
import { LoadingSpinner } from "~/components/LoadingSpinner";
import { sendFeedback } from "~/data/sendFeedback";
import { useI18n } from "~/i18n";

const route = getRouteApi("/{-$locale}/");

export const FeedbackModal = () => {
	const { m } = useI18n();
	const { feedbackModal } = route.useSearch();
	const navigate = useNavigate();
	const [message, setMessage] = useState("");
	const [email, setEmail] = useState("");
	const [website, setWebsite] = useState("");
	const [isSending, setIsSending] = useState(false);

	const close = () => {
		navigate({
			from: "/{-$locale}/",
			search: (prev) => ({ ...prev, feedbackModal: false }),
		});
		setMessage("");
		setEmail("");
	};

	const handleClose = () => {
		if (message.trim() && !window.confirm(m.discardFeedback)) return;
		close();
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setIsSending(true);
		try {
			await Promise.all([
				sendFeedback({
					data: { message: message.trim(), email: email.trim(), website },
				}),
				new Promise((r) => setTimeout(r, 1000)),
			]);
			close();
			toast.success(m.feedbackThanks);
		} catch {
			toast.error(m.feedbackError);
		} finally {
			setIsSending(false);
		}
	};

	return (
		<>
			<Toaster richColors position="bottom-center" />
			<Transition appear show={feedbackModal}>
				<Dialog
					onClose={handleClose}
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
									{m.sendFeedback}
								</DialogTitle>
							</div>
							<form onSubmit={handleSubmit}>
								<div className="relative flex-auto overflow-y-auto p-4">
									<Description className="mb-3 text-sm">
										{m.feedbackIntro}
									</Description>
									<textarea
										value={message}
										onChange={(e) => setMessage(e.target.value)}
										placeholder={m.feedbackPlaceholder}
										aria-label={m.feedback}
										rows={5}
										required
										disabled={isSending}
										className="w-full resize-none rounded border border-gray-300 bg-white p-3 text-sm placeholder:text-gray-400 focus:border-blue-900 focus:ring-1 focus:ring-blue-900 focus:outline-none disabled:opacity-50"
									/>
									<input
										type="email"
										value={email}
										onChange={(e) => setEmail(e.target.value)}
										placeholder={m.emailPlaceholder}
										aria-label={m.emailPlaceholder}
										disabled={isSending}
										className="mt-3 w-full rounded border border-gray-300 bg-white p-3 text-sm placeholder:text-gray-400 focus:border-blue-900 focus:ring-1 focus:ring-blue-900 focus:outline-none disabled:opacity-50"
									/>
									{/* People never see this one. Bots fill it in, and their messages aren't sent */}
									<input
										name="website"
										value={website}
										onChange={(e) => setWebsite(e.target.value)}
										tabIndex={-1}
										autoComplete="off"
										aria-hidden="true"
										className="hidden"
									/>
								</div>
								<div className="flex shrink-0 flex-wrap items-center justify-end gap-2 rounded-b border-t border-gray-300 p-4">
									<button
										type="button"
										onClick={handleClose}
										className="flex items-center rounded bg-white px-6 py-2.5 text-xs leading-tight font-medium text-blue-900 uppercase ring-1 ring-gray-300 transition duration-150 ease-in-out ring-inset hover:scale-105 hover:bg-gray-50 focus:ring-2 focus:ring-blue-900 focus:outline-none active:bg-gray-200"
									>
										{m.close}
									</button>
									<button
										type="submit"
										disabled={isSending}
										className="flex items-center rounded bg-blue-900 px-6 py-2.5 text-xs leading-tight font-medium text-white uppercase transition duration-150 ease-in-out hover:scale-105 hover:bg-blue-800 focus:border-blue-900 focus:ring-2 focus:ring-blue-900 focus:ring-offset-2 focus:outline-none active:bg-blue-950"
									>
										{isSending ? m.submitting : m.submit}
										{isSending && <LoadingSpinner />}
									</button>
								</div>
							</form>
						</DialogPanel>
					</TransitionChild>
				</Dialog>
			</Transition>
		</>
	);
};

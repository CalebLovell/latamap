import { getRouteApi, useNavigate } from "@tanstack/react-router";
import { useI18n } from "~/i18n";

const route = getRouteApi("/{-$locale}/");

export const FeedbackButton = () => {
	const { m } = useI18n();
	const { feedbackModal, timeline } = route.useSearch();
	const navigate = useNavigate();

	if (feedbackModal || timeline) return null;

	return (
		<button
			type="button"
			onClick={() =>
				navigate({
					from: "/{-$locale}/",
					search: (prev) => ({ ...prev, feedbackModal: true }),
				})
			}
			className="fixed right-0 bottom-27 rounded-l-md border border-r-0 border-gray-300 bg-white px-1.5 py-2 text-xs text-gray-900 shadow transition-colors hover:bg-blue-50 hover:text-blue-900 md:top-2/5 md:bottom-auto md:-translate-y-1/2 md:py-3"
		>
			<span className="rotate-180 [writing-mode:vertical-rl]">
				{m.feedback}
			</span>
		</button>
	);
};

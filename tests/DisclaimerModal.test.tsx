import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

const navigate = vi.fn();
vi.mock("@tanstack/react-router", () => ({
	getRouteApi: () => ({ useSearch: () => ({ disclaimerModal: true }) }),
	useNavigate: () => navigate,
}));

import { DisclaimerModal } from "~/components/DisclaimerModal";

it("opens the feedback form in place of the explanation", () => {
	render(<DisclaimerModal />);
	fireEvent.click(
		screen.getByRole("button", { name: "Send me feedback here" }),
	);
	const { search } = navigate.mock.calls[0][0];
	expect(search({ disclaimerModal: true })).toEqual({
		disclaimerModal: false,
		feedbackModal: true,
	});
});

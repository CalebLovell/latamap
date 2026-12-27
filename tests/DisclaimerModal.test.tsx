import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

vi.mock("@tanstack/react-router", () => ({
	getRouteApi: () => ({ useSearch: () => ({ disclaimerModal: true }) }),
	useNavigate: () => vi.fn(),
}));

import { DisclaimerModal } from "~/components/DisclaimerModal";
import { sources } from "~/data/types";

it("links every published source the map uses", () => {
	render(<DisclaimerModal />);
	const published = Object.values(sources).filter((s) => s.url);
	expect(published).toHaveLength(13);
	for (const { shortName, url } of published)
		expect(screen.getByRole("link", { name: shortName })).toHaveAttribute("href", url);
});

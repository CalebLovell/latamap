import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
	type LeaderReturn,
	type RegimePeriodReturn,
	regimes,
} from "~/data/types";
import { createMockLeader } from "./factories";

let mockLeaders: LeaderReturn[] = [];
let mockPeriods: RegimePeriodReturn[] = [];
const search = { panel: true, date: "2002-01-01", country: "Test Country" };

vi.mock("@tanstack/react-router", async (importOriginal) => ({
	...(await importOriginal<typeof import("@tanstack/react-router")>()),
	getRouteApi: () => ({
		useSearch: () => search,
		useLoaderData: () => ({ leaders: mockLeaders, regimePeriods: mockPeriods }),
	}),
	useNavigate: () => vi.fn(),
}));

import { DataPanel } from "~/components/DataPanel";

afterEach(() => {
	cleanup();
	mockPeriods = [];
	search.country = "Test Country";
});

const sourceLink = () => screen.queryByRole("link", { name: /^Source:/ });

describe("DataPanel", () => {
	it("shows the source as an icon link that opens in a new tab", () => {
		mockLeaders = [
			createMockLeader({ leaningSourceUrl: "https://example.com/source" }),
		];
		render(<DataPanel />);
		expect(sourceLink()).toHaveAttribute("href", "https://example.com/source");
		expect(sourceLink()).toHaveAttribute("target", "_blank");
		expect(sourceLink()).toHaveTextContent("");
		expect(screen.queryByText(/Source/)).not.toBeInTheDocument();
	});

	it("names only the source on the link, with no explanation", () => {
		mockLeaders = [createMockLeader({ leaningSource: "herre" })];
		render(<DataPanel />);
		expect(sourceLink()).toHaveAccessibleName(
			"Source: Herre 2023, opens in a new tab",
		);
		expect(sourceLink()).toHaveAttribute("title", "Source: Herre 2023");
	});

	it("shows an unrated leader without a source link", () => {
		mockLeaders = [
			createMockLeader({
				leaning: 10,
				leaningSource: "none",
				leaningSourceUrl: null,
			}),
		];
		render(<DataPanel />);
		const leaning = screen.getByText("Political Leaning").closest("dt");
		expect(leaning?.nextElementSibling).toHaveTextContent("No Data");
		expect(screen.queryByText("No published rating")).not.toBeInTheDocument();
		expect(sourceLink()).toBeNull();
	});

	it("shows a colony's leaning as colonial, with a source on both lines", () => {
		mockLeaders = [
			createMockLeader({
				leaning: 8,
				leaningSource: "none",
				leaningSourceUrl: null,
				rulerType: "spanishColony",
			}),
		];
		render(<DataPanel />);
		expect(screen.getByText("Colonial")).toBeInTheDocument();
		expect(screen.getByText("Foreign Rule")).toBeInTheDocument();
		expect(
			screen.getAllByRole("link", { name: /^Source: V-Dem/ }),
		).toHaveLength(2);
	});

	it("shows one government type with one link for a military ruler", () => {
		mockLeaders = [
			createMockLeader({
				leaning: 10,
				leaningSource: "none",
				leaningSourceUrl: null,
				rulerType: "military",
			}),
		];
		mockPeriods = [
			{
				regime: regimes.NON_ELECTORAL_AUTOCRACY,
				startYear: 1789,
				endYear: null,
				source: "lied",
				sourceUrl: null,
				Country: { name: mockLeaders[0].Country.name },
			},
		];
		render(<DataPanel />);
		expect(screen.getByText("Closed Autocracy")).toBeInTheDocument();
		expect(screen.queryByText(/Military/)).toBeNull();
		expect(screen.getAllByRole("link")).toHaveLength(1);
		expect(sourceLink()).toHaveAccessibleName(
			"Source: LIED, opens in a new tab",
		);
	});

	it("links Wikipedia for a colony V-Dem does not cover", () => {
		mockLeaders = [
			createMockLeader({
				leaning: 10,
				leaningSource: "none",
				rulerType: "spanishColony",
				Country: { name: "Puerto Rico" },
			}),
		];
		search.country = "Puerto Rico";
		render(<DataPanel />);
		expect(sourceLink()).toHaveAttribute(
			"href",
			"https://en.wikipedia.org/wiki/Captaincy_General_of_Puerto_Rico",
		);
	});
});

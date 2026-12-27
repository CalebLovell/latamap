import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const date = "2002-01-01";
let searchValue: {
	key: boolean;
	scheme: "default" | "inverted";
	date: string;
} = { key: true, scheme: "default", date };

vi.mock("@tanstack/react-router", () => ({
	getRouteApi: () => ({
		useSearch: () => searchValue,
	}),
}));

import { Key } from "~/components/Key";
import { leaningLabels, leanings } from "~/data/types";

afterEach(() => {
	cleanup();
	searchValue = { key: true, scheme: "default", date };
});

describe("Key", () => {
	it("renders nothing when the key search param is false", () => {
		searchValue = { key: false, scheme: "default", date };
		const { container } = render(<Key />);
		expect(container).toBeEmptyDOMElement();
	});

	it("separates leaning colors from government patterns", () => {
		render(<Key />);
		expect(screen.getByText("Leaning")).toBeInTheDocument();
		expect(screen.getByText("Government Type")).toBeInTheDocument();
	});

	it("lists every option, in the same order, on every date", () => {
		const rows = () => {
			const { container, unmount } = render(<Key />);
			const text = [...container.querySelectorAll("p")].map(
				(p) => p.textContent,
			);
			unmount();
			return text;
		};
		for (const day of ["1800-01-01", "1900-01-01", "2002-01-01"]) {
			searchValue = { key: true, scheme: "default", date: day };
			expect(rows()).toEqual([
				"Leaning",
				"Left",
				"Center",
				"Right",
				"Colonial",
				"No Data",
				"Government Type",
				"Democracy",
				"Autocracy",
				"Closed Autocracy",
				"Foreign Rule",
			]);
		}
	});

	it("renders every government type, with democracies unpatterned", () => {
		render(<Key />);
		for (const label of ["Democracy", "Autocracy", "Closed Autocracy"])
			expect(screen.getByText(label)).toBeInTheDocument();
		expect(screen.getByText("No Data")).toBeInTheDocument();
		const rects = (id: string) =>
			screen.getByTestId(`government-swatch-${id}`).querySelectorAll("rect");
		expect(rects("democracy")).toHaveLength(1);
		expect(rects("closedAutocracy")).toHaveLength(2);
	});

	it("uses the default color scheme's Left color when scheme is 'default'", () => {
		render(<Key />);
		const left = screen.getByText(leaningLabels[leanings.LEFT]);
		const swatch = left.previousElementSibling as HTMLElement;
		expect(swatch.style.backgroundColor).toBe("rgb(215, 17, 27)");
	});

	it("uses the inverted color scheme's Left color when scheme is 'inverted'", () => {
		searchValue = { key: true, scheme: "inverted", date };
		render(<Key />);
		const left = screen.getByText(leaningLabels[leanings.LEFT]);
		const swatch = left.previousElementSibling as HTMLElement;
		expect(swatch.style.backgroundColor).toBe("rgb(28, 133, 196)");
	});
});

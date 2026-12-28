import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("~/components/Timeline", () => ({
	timelineConfig: { step: 1, min: 1789, max: 2026, background: "", accent: "" },
}));

import { PlaybackBar } from "~/components/PlaybackBar";

afterEach(cleanup);

describe("PlaybackBar", () => {
	const defaultProps = {
		selectedYear: 2000,
		setSelectedYear: vi.fn(),
	};

	it("renders play button initially", () => {
		render(<PlaybackBar {...defaultProps} />);
		expect(
			screen.getByTitle("Autoplay Timeline"),
		).toBeInTheDocument();
	});

	it("toggles to pause button when clicked", () => {
		render(<PlaybackBar {...defaultProps} />);
		fireEvent.click(screen.getByTitle("Autoplay Timeline"));
		expect(screen.getByTitle("Pause Timeline")).toBeInTheDocument();
	});

	it("toggles back to play when paused", () => {
		render(<PlaybackBar {...defaultProps} />);
		const playBtn = screen.getByTitle("Autoplay Timeline");
		fireEvent.click(playBtn);
		fireEvent.click(screen.getByTitle("Pause Timeline"));
		expect(screen.getByTitle("Autoplay Timeline")).toBeInTheDocument();
	});

	it("renders speed controls", () => {
		render(<PlaybackBar {...defaultProps} />);
		expect(
			screen.getByTitle("Decrease Timeline Speed"),
		).toBeInTheDocument();
		expect(
			screen.getByTitle("Increase Timeline Speed"),
		).toBeInTheDocument();
	});

	it("shows default speed of 1x", () => {
		render(<PlaybackBar {...defaultProps} />);
		expect(screen.getByText("Speed 1x")).toBeInTheDocument();
	});

	it("increases speed when increase button is clicked", () => {
		render(<PlaybackBar {...defaultProps} />);
		fireEvent.click(screen.getByTitle("Increase Timeline Speed"));
		expect(screen.getByText("Speed 1.5x")).toBeInTheDocument();
	});

	it("decreases speed when decrease button is clicked", () => {
		render(<PlaybackBar {...defaultProps} />);
		fireEvent.click(screen.getByTitle("Increase Timeline Speed"));
		expect(screen.getByText("Speed 1.5x")).toBeInTheDocument();
		fireEvent.click(screen.getByTitle("Decrease Timeline Speed"));
		expect(screen.getByText("Speed 1x")).toBeInTheDocument();
	});

	it("does not exceed max speed of 8x", () => {
		render(<PlaybackBar {...defaultProps} />);
		const increaseBtn = screen.getByTitle("Increase Timeline Speed");
		for (let i = 0; i < 10; i++) {
			fireEvent.click(increaseBtn);
		}
		expect(screen.getByText("Speed 8x")).toBeInTheDocument();
		expect(increaseBtn).toBeDisabled();
	});

	it("does not go below min speed of 0.5x", () => {
		render(<PlaybackBar {...defaultProps} />);
		const decreaseBtn = screen.getByTitle("Decrease Timeline Speed");
		for (let i = 0; i < 10; i++) {
			fireEvent.click(decreaseBtn);
		}
		expect(screen.getByText("Speed 0.5x")).toBeInTheDocument();
		expect(decreaseBtn).toBeDisabled();
	});

	it("plays as fast as the label says", () => {
		vi.useFakeTimers();
		const setSelectedYear = vi.fn();
		render(<PlaybackBar {...defaultProps} setSelectedYear={setSelectedYear} />);
		fireEvent.click(screen.getByTitle("Autoplay Timeline"));
		const stepsIn10Seconds = () => {
			setSelectedYear.mockClear();
			vi.advanceTimersByTime(10_000);
			return setSelectedYear.mock.calls.length;
		};
		const normal = stepsIn10Seconds();
		for (const label of [1.5, 2, 4, 8]) {
			fireEvent.click(screen.getByTitle("Increase Timeline Speed"));
			expect(screen.getByText(`Speed ${label}x`)).toBeInTheDocument();
			const steps = stepsIn10Seconds();
			expect(Math.abs(steps - normal * label)).toBeLessThanOrEqual(1);
		}
		vi.useRealTimers();
	});
});

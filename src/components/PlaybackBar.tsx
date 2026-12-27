import {
	BackwardIcon,
	ForwardIcon,
	PauseCircleIcon,
	PlayCircleIcon,
} from "@heroicons/react/24/solid";
import * as React from "react";
import { timelineConfig } from "~/components/Timeline";
import { useI18n } from "~/i18n";

type Props = {
	selectedYear: number;
	setSelectedYear: (year: number) => void;
};

const captionClass =
	"text-xs font-semibold leading-5 text-gray-900 whitespace-nowrap";
const buttonClass =
	"flex rounded-full p-0.5 text-gray-900 duration-150 ease-in-out enabled:hover:bg-blue-100 enabled:active:scale-95 disabled:opacity-30";

export const PlaybackBar = ({ selectedYear, setSelectedYear }: Props) => {
	const { m } = useI18n();
	const { min, max } = timelineConfig;

	const [isPlaying, setIsPlaying] = React.useState(false);
	const speeds = [
		{ value: 875, label: 0.25 },
		{ value: 750, label: 0.5 },
		{ value: 625, label: 0.75 },
		{ value: 500, label: 1 },
		{ value: 375, label: 1.25 },
		{ value: 250, label: 1.5 },
		{ value: 125, label: 1.75 },
		{ value: 67.5, label: 2 },
	];
	const baseSpeed = speeds[3];
	const [speed, setSpeed] = React.useState(baseSpeed);

	const selectedYearRef = React.useRef(selectedYear);
	selectedYearRef.current = selectedYear;

	React.useEffect(() => {
		if (!isPlaying) return;
		const interval = setInterval(() => {
			const current = selectedYearRef.current;
			if (current >= max) {
				setSelectedYear(min);
				return;
			}
			setSelectedYear(current + 1);
		}, speed.value);
		return () => clearInterval(interval);
	}, [isPlaying, speed, setSelectedYear]);

	const increaseSpeed = () => {
		const index = speeds.findIndex((s) => s.value === speed.value);
		if (index === speeds.length - 1) return;
		setSpeed(speeds[index + 1]);
	};

	const decreaseSpeed = () => {
		const index = speeds.findIndex((s) => s.value === speed.value);
		if (index === 0) return;
		setSpeed(speeds[index - 1]);
	};

	const PlayIcon = isPlaying ? PauseCircleIcon : PlayCircleIcon;

	return (
		// Fixed columns, so the buttons stay put as the speed text gets longer
		<div className="grid grid-cols-[repeat(3,6.5rem)] justify-items-center">
			<p className={captionClass}>{m.slower}</p>
			<p className={captionClass}>
				{m.speed} {speed.label}x
			</p>
			<p className={captionClass}>{m.faster}</p>
			<button
				title={m.decreaseSpeed}
				type="button"
				className={buttonClass}
				onClick={decreaseSpeed}
				disabled={speed.value === speeds[0].value}
			>
				<BackwardIcon className="h-8 w-8" />
			</button>
			<button
				title={isPlaying ? m.pauseTimeline : m.playTimeline}
				type="button"
				className={buttonClass}
				onClick={() => setIsPlaying(!isPlaying)}
			>
				<PlayIcon className="h-9 w-9" />
			</button>
			<button
				title={m.increaseSpeed}
				type="button"
				className={buttonClass}
				onClick={increaseSpeed}
				disabled={speed.value === speeds[speeds.length - 1].value}
			>
				<ForwardIcon className="h-8 w-8" />
			</button>
		</div>
	);
};

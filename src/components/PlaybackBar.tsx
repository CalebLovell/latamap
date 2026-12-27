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

// Years per second at 1x. The other speeds are true multiples of it.
const yearsPerSecond = 2;
const speeds = [0.5, 0.75, 1, 1.5, 2, 4, 8];

const captionClass =
	"text-xs font-semibold leading-5 text-gray-900 whitespace-nowrap";
const buttonClass =
	"flex rounded-full p-0.5 text-gray-900 duration-150 ease-in-out enabled:hover:bg-blue-100 enabled:active:scale-95 disabled:opacity-30";

export const PlaybackBar = ({ selectedYear, setSelectedYear }: Props) => {
	const { m } = useI18n();
	const { min, max } = timelineConfig;

	const [isPlaying, setIsPlaying] = React.useState(false);
	const [speed, setSpeed] = React.useState(1);

	// Kept in a ref so that a new year doesn't restart the timer, which would
	// add the time it takes to draw the map to every step.
	const stepRef = React.useRef(() => {});
	stepRef.current = () =>
		setSelectedYear(selectedYear >= max ? min : selectedYear + 1);

	React.useEffect(() => {
		if (!isPlaying) return;
		const interval = setInterval(
			() => stepRef.current(),
			1000 / (yearsPerSecond * speed),
		);
		return () => clearInterval(interval);
	}, [isPlaying, speed]);

	const changeSpeed = (steps: number) =>
		setSpeed(speeds[speeds.indexOf(speed) + steps] ?? speed);

	const PlayIcon = isPlaying ? PauseCircleIcon : PlayCircleIcon;

	return (
		// Fixed columns, so the buttons stay put as the speed text gets longer
		<div className="grid grid-cols-[repeat(3,6.5rem)] justify-items-center">
			<p className={captionClass}>{m.slower}</p>
			<p className={captionClass}>
				{m.speed} {speed}x
			</p>
			<p className={captionClass}>{m.faster}</p>
			<button
				title={m.decreaseSpeed}
				type="button"
				className={buttonClass}
				onClick={() => changeSpeed(-1)}
				disabled={speed === speeds[0]}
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
				onClick={() => changeSpeed(1)}
				disabled={speed === speeds[speeds.length - 1]}
			>
				<ForwardIcon className="h-8 w-8" />
			</button>
		</div>
	);
};

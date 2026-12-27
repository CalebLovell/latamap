import {
	BackwardIcon,
	ForwardIcon,
	MinusIcon,
	PauseCircleIcon,
	PlayCircleIcon,
	PlusIcon,
} from "@heroicons/react/24/solid";
import * as React from "react";
import { timelineConfig } from "~/components/Timeline";
import { useI18n } from "~/i18n";

type Props = {
	selectedYear: number;
	setSelectedYear: (year: number) => void;
};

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

	const [variant, setVariant] = React.useState("");
	React.useEffect(
		() => setVariant(localStorage.getItem("speedDesign") ?? ""),
		[],
	);

	const index = speeds.findIndex((s) => s.value === speed.value);
	const round =
		"flex rounded-full p-0.5 text-gray-900 duration-150 ease-in-out hover:bg-blue-100 active:scale-95 disabled:opacity-30";
	const caption =
		"text-xs font-semibold leading-5 text-gray-900 whitespace-nowrap";
	const PlayIcon = isPlaying ? PauseCircleIcon : PlayCircleIcon;
	const play = (
		<button
			title={isPlaying ? m.pauseTimeline : m.playTimeline}
			type="button"
			className={round}
			onClick={() => setIsPlaying(!isPlaying)}
		>
			<PlayIcon className="h-9 w-9" />
		</button>
	);

	if (variant === "a")
		return (
			<div className="grid grid-cols-3 justify-items-center gap-x-3">
				<p className={caption}>{m.slower}</p>
				<p className={caption}>
					{m.speed} {speed.label}x
				</p>
				<p className={caption}>{m.faster}</p>
				<button
					title={m.decreaseSpeed}
					type="button"
					className={round}
					onClick={decreaseSpeed}
					disabled={index === 0}
				>
					<BackwardIcon className="h-8 w-8" />
				</button>
				{play}
				<button
					title={m.increaseSpeed}
					type="button"
					className={round}
					onClick={increaseSpeed}
					disabled={index === speeds.length - 1}
				>
					<ForwardIcon className="h-8 w-8" />
				</button>
			</div>
		);

	if (variant === "b")
		return (
			<div className="flex items-end gap-4">
				{play}
				<div className="flex flex-col items-center gap-0.5">
					<p className={caption}>{m.speed}</p>
					<div className="flex h-9 items-center overflow-hidden rounded-md border-2 border-gray-800 bg-white text-gray-900">
						<button
							title={m.decreaseSpeed}
							type="button"
							className="flex h-full w-10 items-center justify-center hover:bg-blue-100 disabled:opacity-30"
							onClick={decreaseSpeed}
							disabled={index === 0}
						>
							<MinusIcon className="h-5 w-5" />
						</button>
						<p className="w-14 text-center text-sm font-bold">{speed.label}x</p>
						<button
							title={m.increaseSpeed}
							type="button"
							className="flex h-full w-10 items-center justify-center hover:bg-blue-100 disabled:opacity-30"
							onClick={increaseSpeed}
							disabled={index === speeds.length - 1}
						>
							<PlusIcon className="h-5 w-5" />
						</button>
					</div>
				</div>
			</div>
		);

	if (variant === "c")
		return (
			<div className="flex items-end gap-4">
				{play}
				<fieldset className="flex flex-col items-center gap-0.5">
					<legend className={`${caption} mx-auto mb-0.5`}>{m.speed}</legend>
					<div className="flex h-9 overflow-hidden rounded-md border-2 border-gray-800 bg-white">
						{[1, 3, 5, 7].map((i) => (
							<button
								key={i}
								type="button"
								aria-pressed={index === i}
								className={`w-12 text-sm font-bold ${index === i ? "bg-gray-800 text-white" : "text-gray-900 hover:bg-blue-100"}`}
								onClick={() => setSpeed(speeds[i])}
							>
								{speeds[i].label}x
							</button>
						))}
					</div>
				</fieldset>
			</div>
		);

	if (variant === "d")
		return (
			<div className="flex items-end gap-4">
				{play}
				<div className="flex flex-col items-center gap-0.5">
					<p className={caption}>
						{m.speed} {speed.label}x
					</p>
					<div className="flex h-9 items-center gap-2">
						<span className="text-xs text-gray-900">{m.slower}</span>
						<div className="flex h-full items-end">
							{speeds.map((s, i) => (
								<button
									key={s.label}
									type="button"
									title={`${s.label}x`}
									className="flex h-full w-4 items-end justify-center"
									onClick={() => setSpeed(s)}
								>
									<span
										className={`w-3 rounded-sm ${i <= index ? "bg-gray-800" : "bg-gray-400"}`}
										style={{ height: `${25 + i * 10.7}%` }}
									/>
								</button>
							))}
						</div>
						<span className="text-xs text-gray-900">{m.faster}</span>
					</div>
				</div>
			</div>
		);

	return (
		<div className="relative flex items-center gap-4">
			<p className="absolute -left-19 text-sm font-bold">{m.speed}</p>
			<button
				title={m.decreaseSpeed}
				type="button"
				className="flex rounded-full p-1.5 text-gray-900 duration-150 ease-in-out hover:bg-blue-100 active:scale-95"
				onClick={decreaseSpeed}
			>
				<BackwardIcon className="h-8 w-8" />
			</button>
			<button
				title={isPlaying ? m.pauseTimeline : m.playTimeline}
				type="button"
				className="rounded-full p-1.5 text-gray-900 duration-150 ease-in-out hover:bg-blue-100 active:scale-95"
				onClick={() => setIsPlaying(!isPlaying)}
			>
				{isPlaying ? (
					<PauseCircleIcon className="h-8 w-8" />
				) : (
					<PlayCircleIcon className="h-8 w-8" />
				)}
			</button>
			<button
				title={m.increaseSpeed}
				type="button"
				className="rounded-full p-1.5 text-gray-900 duration-150 ease-in-out hover:bg-blue-100 active:scale-95"
				onClick={increaseSpeed}
			>
				<ForwardIcon className="h-8 w-8" />
			</button>
			<p className="absolute -right-12 text-sm font-bold">{speed.label}x</p>
		</div>
	);
};

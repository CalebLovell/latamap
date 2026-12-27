import { getRouteApi } from "@tanstack/react-router";
import { type ReactNode, useRef } from "react";
import Draggable from "react-draggable";
import { RegimePatterns } from "~/components/RegimePatterns";
import {
	type GovernmentType,
	getLeaningColors,
	governmentTypes,
	leanings,
} from "~/data/types";
import { useI18n } from "~/i18n";

const route = getRouteApi("/{-$locale}/");

/** The legend is the same on every date, so it lists every color and pattern the map can show. */
export const keyLeanings = [
	leanings.LEFT,
	leanings.CENTRIST,
	leanings.RIGHT,
	leanings.COLONIAL,
	leanings.UNRATED,
] as const;

export const keyGovernments: GovernmentType[] = [
	`democracy`,
	`autocracy`,
	`closedAutocracy`,
	`foreignRule`,
];

const swatchClass = `mr-2 h-5 w-3 flex-none transition duration-500 ease-in-out sm:h-8`;

const KeyHeading = ({ children }: { children: ReactNode }) => (
	<p className="mt-3 text-[10px] font-semibold tracking-wide text-gray-600 uppercase sm:text-xs">
		{children}
	</p>
);

const KeyRow = ({ swatch, label }: { swatch: ReactNode; label: string }) => (
	<div className="mt-1 flex items-center">
		{swatch}
		<p className="text-xs font-semibold text-black sm:text-sm">{label}</p>
	</div>
);

const ColorRow = ({ color, label }: { color: string; label: string }) => (
	<KeyRow
		label={label}
		swatch={<div className={swatchClass} style={{ backgroundColor: color }} />}
	/>
);

export const Key = () => {
	const { m } = useI18n();
	const nodeRef = useRef<HTMLDivElement>(null);
	const { key, scheme } = route.useSearch();

	if (!key) return null;

	const colors = getLeaningColors(scheme);

	return (
		<Draggable
			nodeRef={nodeRef}
			bounds="parent"
			defaultClassNameDragged="cursor-grab"
			defaultClassNameDragging="cursor-grabbing"
		>
			<div
				ref={nodeRef}
				className="absolute bottom-8 left-0.5 rounded-lg p-2 md:bottom-16"
			>
				<KeyHeading>{m.leaning}</KeyHeading>
				{keyLeanings.map((leaning) => (
					<ColorRow
						key={leaning}
						color={colors[leaning]}
						label={m.leanings[leaning]}
					/>
				))}
				<KeyHeading>{m.governmentType}</KeyHeading>
				<svg className="absolute h-0 w-0" aria-hidden="true">
					<RegimePatterns idSuffix="-key" />
				</svg>
				{keyGovernments.map((type) => {
					const { pattern } = governmentTypes[type];
					return (
						<KeyRow
							key={type}
							label={m.governments[type]}
							swatch={
								<svg
									className={swatchClass}
									aria-hidden="true"
									data-testid={`government-swatch-${type}`}
								>
									<rect width="100%" height="100%" fill="rgb(160,160,160)" />
									{pattern ? (
										<rect
											width="100%"
											height="100%"
											fill={`url(#${pattern}-key)`}
										/>
									) : null}
								</svg>
							}
						/>
					);
				})}
			</div>
		</Draggable>
	);
};

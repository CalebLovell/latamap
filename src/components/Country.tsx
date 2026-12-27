import { getRouteApi, useNavigate } from "@tanstack/react-router";
import clsx from "clsx";
import type { Feature, GeoJsonProperties, Geometry } from "geojson";
import { path } from "~/data/map";
import type { GovernmentType, LeaderReturn } from "~/data/types";
import { getLeaningColors, governmentTypes, noDataColor } from "~/data/types";
import { useI18n } from "~/i18n";

const patterns = Object.values(governmentTypes).flatMap(({ pattern }) =>
	pattern ? [pattern] : [],
);

const route = getRouteApi("/{-$locale}/");

type Props = {
	feature: Feature<Geometry, GeoJsonProperties>;
	centroid: [number, number];
	leader: LeaderReturn | undefined;
	governmentType: GovernmentType | undefined;
	onSelect: () => void;
	onDeselect: () => void;
};

export const Country = ({
	feature,
	centroid,
	leader,
	governmentType,
	onSelect,
	onDeselect,
}: Props) => {
	const i18n = useI18n();
	const { m } = i18n;
	const { scheme, country: selectedCountry } = route.useSearch();
	const navigate = useNavigate();

	const name = feature.properties?.ADMIN;
	const label = i18n.data(String(name));
	const code = i18n.countryCode(String(feature.properties?.ISO_A3));
	const fill = leader
		? getLeaningColors(scheme)[
				leader.leaning as keyof ReturnType<typeof getLeaningColors>
			]
		: noDataColor;
	const pattern = governmentType && governmentTypes[governmentType].pattern;
	const pathResult = path(feature);
	const d = pathResult ? String(pathResult) : undefined;

	const onClick = (e: React.MouseEvent) => {
		e.stopPropagation();
		if (name === selectedCountry) {
			onDeselect();
			return;
		}
		navigate({
			from: "/{-$locale}/",
			search: (prev) => ({ ...prev, country: name }),
		});
		onSelect();
	};

	return (
		<>
			{/** biome-ignore lint/a11y/useSemanticElements: <must be a path element> */}
			<path
				role="button"
				tabIndex={0}
				aria-label={m.selectCountry(label)}
				onKeyDown={(e) => {
					if (e.key === "Enter" || e.key === " ") {
						e.stopPropagation();
						if (name === selectedCountry) {
							onDeselect();
							return;
						}
						navigate({
							from: "/{-$locale}/",
							search: (prev) => ({ ...prev, country: name }),
						});
						onSelect();
					}
				}}
				id={name?.replace(/\s+/g, "-")}
				d={d}
				fill={fill}
				onClick={onClick}
				className="cursor-pointer outline-none [transition:fill_var(--year-fade)_ease-in-out,opacity_500ms_ease-in-out] hover:opacity-80 focus:opacity-80 active:opacity-50"
				style={{ WebkitTapHighlightColor: `transparent` }}
			>
				<title>{label}</title>
			</path>
			{/* Every pattern is always drawn, so a change of government fades like a change of color. */}
			{patterns.map((id) => (
				<path
					key={id}
					d={d}
					fill={`url(#${id})`}
					className={clsx(
						`pointer-events-none transition-opacity duration-(--year-fade) ease-in-out`,
						id === pattern ? `opacity-100` : `opacity-0`,
					)}
				/>
			))}
			<text
				x={Math.round(centroid[0] * 100) / 100}
				y={Math.round(centroid[1] * 100) / 100}
				className="pointer-events-none font-semibold select-none"
				style={{
					fontWeight: `bold`,
					fontSize: `6px`,
					textAnchor: `middle`,
					alignmentBaseline: `middle`,
				}}
			>
				{code}
			</text>
		</>
	);
};

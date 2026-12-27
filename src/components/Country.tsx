import { getRouteApi, useNavigate } from "@tanstack/react-router";
import type { Feature, GeoJsonProperties, Geometry } from "geojson";
import { path } from "~/data/map";
import type { GovernmentType, LeaderReturn } from "~/data/types";
import { getLeaningColors, governmentTypes, noDataColor } from "~/data/types";

const route = getRouteApi("/");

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
	const { scheme, country: selectedCountry } = route.useSearch();
	const navigate = useNavigate();

	const name = feature.properties?.ADMIN;
	const ISO_A3 = feature.properties?.ISO_A3;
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
			from: "/",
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
				aria-label={`Select ${name}`}
				onKeyDown={(e) => {
					if (e.key === "Enter" || e.key === " ") {
						e.stopPropagation();
						if (name === selectedCountry) {
							onDeselect();
							return;
						}
						navigate({
							from: "/",
							search: (prev) => ({ ...prev, country: name }),
						});
						onSelect();
					}
				}}
				id={name?.replace(/\s+/g, "-")}
				d={d}
				fill={fill}
				onClick={onClick}
				className="cursor-pointer transition duration-500 ease-in-out outline-none hover:opacity-80 focus:opacity-80 active:opacity-50"
				style={{ WebkitTapHighlightColor: `transparent` }}
			>
				<title>{name}</title>
			</path>
			{pattern ? (
				<path d={d} fill={`url(#${pattern})`} className="pointer-events-none" />
			) : null}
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
				{ISO_A3}
			</text>
		</>
	);
};

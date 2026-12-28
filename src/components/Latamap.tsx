import { getRouteApi } from "@tanstack/react-router";
import * as d3 from "d3";
import * as React from "react";
import { Borders } from "~/components/Borders";
import { Country } from "~/components/Country";
import { RegimePatterns } from "~/components/RegimePatterns";
import {
	adjustCentroids,
	laTopoJson,
	mapHeight,
	mapWidth,
	path,
} from "~/data/map";
import { getGovernment, getLeadersByDate } from "~/data/types";
import { useI18n } from "~/i18n";
import { parseDateParam } from "~/utils/date";

const route = getRouteApi("/{-$locale}/");

/** Longest fade between two dates, in ms. */
const maxFade = 1000;

export const Latamap = () => {
	const { m } = useI18n();
	const { leaders, regimePeriods } = route.useLoaderData();
	const { date: dateParam } = route.useSearch();
	const date = parseDateParam(dateParam);
	const leadersByDate = getLeadersByDate(leaders, date);
	const svgRef = React.useRef<SVGSVGElement>(null);
	const gRef = React.useRef<SVGGElement>(null);

	// Dates that change quickly (playback, dragging) get a shorter fade, so the map keeps up.
	const lastChange = React.useRef(Number.NEGATIVE_INFINITY);
	// biome-ignore lint/correctness/useExhaustiveDependencies: runs once per date
	React.useLayoutEffect(() => {
		const now = performance.now();
		const fade = Math.min(maxFade, 2 * (now - lastChange.current));
		lastChange.current = now;
		svgRef.current?.style.setProperty(`--year-fade`, `${fade}ms`);
	}, [dateParam]);

	const zoom = React.useMemo(
		() =>
			d3
				.zoom()
				.scaleExtent([1, 8])
				.filter(
					(event: Event) =>
						event.type === "wheel" ||
						event.type === "dblclick" ||
						event.type === "mousedown" ||
						event.type === "touchstart",
				)
				.on(`zoom`, (event: d3.D3ZoomEvent<SVGElement, unknown>) => {
					d3.select(gRef.current).attr(`transform`, event.transform.toString());
				}),
		[],
	);

	React.useEffect(() => {
		const svg = svgRef.current;
		if (svg) {
			d3.select<SVGSVGElement, unknown>(svg).call(
				zoom as unknown as d3.ZoomBehavior<SVGSVGElement, unknown>,
			);
		}
		return () => {
			if (svg) {
				d3.select<SVGSVGElement, unknown>(svg).on(".zoom", null);
			}
		};
	}, [zoom]);

	function reset() {
		if (!svgRef.current) return;
		const svg = d3.select(svgRef.current);
		(svg as unknown as d3.Selection<SVGSVGElement, unknown, null, undefined>)
			.transition()
			.duration(750)
			.call(
				// @ts-expect-error types are unknown
				zoom.transform,
				d3.zoomIdentity,
				d3.zoomTransform(svgRef.current).invert([mapWidth / 2, mapHeight / 2]),
			);
	}

	const panTo = React.useCallback(
		(centroid: [number, number]) => {
			if (!svgRef.current) return;
			const k = d3.zoomTransform(svgRef.current).k;
			if (k <= 1) return;
			const newTransform = d3.zoomIdentity
				.translate(
					mapWidth / 2 - k * centroid[0],
					mapHeight / 2 - k * centroid[1],
				)
				.scale(k);
			(
				d3.select(svgRef.current) as unknown as d3.Selection<
					SVGSVGElement,
					unknown,
					null,
					undefined
				>
			)
				.transition()
				.duration(500)
				// @ts-expect-error types are unknown
				.call(zoom.transform, newTransform);
		},
		[zoom],
	);

	const unzoom = React.useCallback(() => {
		if (!svgRef.current) return;
		const { k, x, y } = d3.zoomTransform(svgRef.current);
		if (k <= 1) return;
		const f = 1.5;
		const newK = Math.max(1, k / f);
		const newTransform = d3.zoomIdentity
			.translate(
				mapWidth / 2 - (mapWidth / 2 - x) / f,
				mapHeight / 2 - (mapHeight / 2 - y) / f,
			)
			.scale(newK);
		(
			d3.select(svgRef.current) as unknown as d3.Selection<
				SVGSVGElement,
				unknown,
				null,
				undefined
			>
		)
			.transition()
			.duration(500)
			// @ts-expect-error types are unknown
			.call(zoom.transform, newTransform);
	}, [zoom]);

	return (
		<svg
			ref={svgRef}
			width="100%"
			height="100%"
			viewBox="-4 10 360 480"
			onClick={reset}
			onKeyDown={(e) => {
				if (e.key === "Enter" || e.key === " ") {
					reset();
				}
			}}
			aria-label={m.map}
			style={{ cursor: "grab" }}
		>
			<title>{m.mapHint}</title>
			<RegimePatterns />
			<g ref={gRef}>
				{laTopoJson.features.map((feature) => {
					const name = feature.properties?.ADMIN;
					const leader = leadersByDate?.find((x) => x.Country.name === name);
					const centroid = adjustCentroids(feature);
					const geoCentroid = path.centroid(feature) as [number, number];
					return (
						<Country
							key={name}
							feature={feature}
							centroid={centroid}
							leader={leader}
							governmentType={
								getGovernment(regimePeriods, name, date, leader).type
							}
							onSelect={() => panTo(geoCentroid)}
							onDeselect={unzoom}
						/>
					);
				})}
				<Borders />
			</g>
		</svg>
	);
};

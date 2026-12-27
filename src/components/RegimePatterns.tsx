import { governmentTypes } from "~/data/types";

const stroke = `rgba(0,0,0,0.6)`;

/** SVG <defs> for the government type overlays. Render once inside any <svg> that uses the patterns. */
export const RegimePatterns = ({ idSuffix = `` }: { idSuffix?: string }) => (
	<defs>
		<pattern
			id={`${governmentTypes.autocracy.pattern}${idSuffix}`}
			width="4"
			height="4"
			patternUnits="userSpaceOnUse"
			patternTransform="rotate(45)"
		>
			<line x1="0" y1="0" x2="0" y2="4" stroke={stroke} strokeWidth="0.8" />
		</pattern>
		<pattern
			id={`${governmentTypes.closedAutocracy.pattern}${idSuffix}`}
			width="4"
			height="4"
			patternUnits="userSpaceOnUse"
			patternTransform="rotate(45)"
		>
			<line x1="0" y1="0" x2="0" y2="4" stroke={stroke} strokeWidth="0.8" />
			<line x1="0" y1="0" x2="4" y2="0" stroke={stroke} strokeWidth="0.8" />
		</pattern>
		<pattern
			id={`${governmentTypes.foreignRule.pattern}${idSuffix}`}
			width="4"
			height="4"
			patternUnits="userSpaceOnUse"
		>
			<circle cx="1" cy="1" r="0.6" fill={stroke} />
			<circle cx="3" cy="3" r="0.6" fill={stroke} />
		</pattern>
	</defs>
);

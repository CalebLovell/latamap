export const formatDateParam = (d: Date) =>
	`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const parseDateParam = (s: string) => {
	const [y, m, d] = s.split("-").map(Number);
	const date = new Date(y, m - 1, d);
	if (Number.isNaN(date.getTime())) return new Date();
	const min = new Date(1789, 0, 1);
	const max = new Date();
	if (date < min) return min;
	if (date > max) return max;
	return date;
};

/**
 * Leader dates are calendar days, not moments. Read them by their UTC day so
 * every visitor (and the UTC server) sees the same day whatever their time zone.
 */
export const toDateKey = (d: Date | string) =>
	new Date(d).toISOString().slice(0, 10);

/** A leader date as local midnight of its calendar day, for date-fns `format`. */
export const toCalendarDate = (d: Date | string) => {
	const utc = new Date(d);
	return new Date(utc.getUTCFullYear(), utc.getUTCMonth(), utc.getUTCDate());
};

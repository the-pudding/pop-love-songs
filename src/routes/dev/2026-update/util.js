// Formatting helpers for the review page. No figures live here: every number comes from report.json.
export const SHORT_PERIODS = [
	"≤’69",
	"’70s",
	"’80s",
	"’90s",
	"’00s",
	"’10s",
	"’20s"
];

export const darken = (hex, amount) => {
	const n = parseInt(hex.slice(1), 16);
	const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) =>
		Math.round(v * (1 - amount))
	);
	return `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
};

export const fmtInt = (n) => (n == null ? "–" : n.toLocaleString("en-US"));
export const fmtPct = (n) => (n == null ? "–" : `${n.toFixed(1)}%`);
export const fmtSigned = (n, unit = " pts") =>
	n == null
		? "–"
		: `${n > 0 ? "+" : n < 0 ? "−" : "±"}${Math.abs(n).toFixed(1)}${unit}`;

export const WHEN = {
	draft: "Changed Dec 20",
	round: "Changed Dec 21–23",
	both: "Changed Dec 20 and Dec 21–23"
};

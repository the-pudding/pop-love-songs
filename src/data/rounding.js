// The one place where numbers are rounded for readers: used by the chart, the text's figures (tasks/receive-data.js) and
// the review page (tasks/dev-2026-update.js). Halves go up (away from zero).

// Sums of fractions miss by a hair (0.345 * 100 is 34.49999999999999...), so clear that before looking for a half.
const clean = (x) => Number(x.toFixed(6));
const whole = (x) => Math.sign(x) * Math.round(Math.abs(clean(x)));

/** To the nearest multiple of `step`: roundTo(887, 10) is 890. */
export const roundTo = (x, step = 1) => whole(x / step) * step;

/** To a number of decimals: roundDecimals(9.385, 1) is 9.4. */
export const roundDecimals = (x, decimals) =>
	whole(x * 10 ** decimals) / 10 ** decimals;

/** A share as a whole percentage, without the sign: wholePercent(0.34497) is 34. */
export const wholePercent = (share) => roundTo(100 * share);

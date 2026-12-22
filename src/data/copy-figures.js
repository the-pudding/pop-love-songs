// Figures quoted in copy.js, computed from the data so the text cannot disagree with it. Run `npm run check:copy` to see them.
import rows from "./pop-love-songs-data.json";
import {
	LOVE_SONG_TYPE_CONSTANTS as T,
	SONG_DATA_COLUMNS_ENUM as C
} from "./data-constants.js";

const year = (row) => Math.floor(row[C.date_as_decimal]);
const years = rows.map(year);
const firstYear = Math.min(...years);
const lastYear = Math.max(...years);

const songsOfType = (type) =>
	rows.filter((row) => row[C.love_song_sub_type] === type).length;

// Share of Top 10 weeks held by `types`, as on the aggregate chart: 1958-1969 vs 2020 on.
const weeksShare = (types, from, to) => {
	const inRange = rows.filter((row) => year(row) >= from && year(row) <= to);
	const weeks = (list) =>
		list.reduce((sum, row) => sum + row[C.total_weeks_in_top_10], 0);
	return (
		(100 * weeks(inRange.filter((row) => types.includes(row[C.love_song_sub_type])))) /
		weeks(inRange)
	);
};
const loveShare = (types) => ({
	sixties: weeksShare(types, firstYear, 1969),
	modern: weeksShare(types, 2020, lastYear)
});

const storyOrder = [
	T.serenade,
	T.heartache,
	T.pursuit,
	T.itsComplicated,
	T.goodRiddance,
	T.loveSongForTheSelf
];
const withTypesUpTo = (type) => storyOrder.slice(0, storyOrder.indexOf(type) + 1);

export const figures = {
	totalSongs: rows.length,
	firstYear,
	lastYear,
	loveSongTypes: new Set(
		rows.map((row) => row[C.love_song_sub_type]).filter((t) => t !== T.notALoveSong)
	).size,
	songs: {
		serenade: songsOfType(T.serenade),
		heartache: songsOfType(T.heartache),
		pursuit: songsOfType(T.pursuit),
		itsComplicated: songsOfType(T.itsComplicated),
		goodRiddance: songsOfType(T.goodRiddance),
		loveSongForTheSelf: songsOfType(T.loveSongForTheSelf),
		sexualConfidence: songsOfType(T.sexualConfidence)
	},
	share: {
		serenade: loveShare(withTypesUpTo(T.serenade)),
		withHeartache: loveShare(withTypesUpTo(T.heartache)),
		withLoveSongForTheSelf: loveShare(withTypesUpTo(T.loveSongForTheSelf))
	},
	blindingLightsWeeks: rows.find(
		(row) => row[C.song] === "Blinding Lights" && row[C.performers_list_str].startsWith("The Weeknd")
	)?.[C.total_weeks_in_top_10]
};

// Not in the piece's data: model vs human labels, from labels/report/final.md in foundational-billboard-hits-data.
export const labelAccuracy = { songs: 80, sameCategory: 79, loveOrNot: 92 };

// The author's rounding rules.
export const count = (n) => n.toLocaleString("en-US");
export const roundTo = (n, step) => Math.round(n / step) * step;
export const about = (n) => (n < 100 ? n : roundTo(n, 10)); // category sizes: nearest 10, exact under 100
export const percent = (v) => Math.round(v);

const ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ");
const TENS = "  twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
const underHundred = (n) =>
	n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? ` ${ONES[n % 10]}` : "");
// "one thousand and seventy", "eight hundred and ninety", "eighty five"
export const words = (n) => {
	const thousands = Math.floor(n / 1000);
	const hundreds = Math.floor((n % 1000) / 100);
	const rest = n % 100;
	const parts = [];
	if (thousands) parts.push(`${underHundred(thousands)} thousand`);
	if (hundreds) parts.push(`${ONES[hundreds]} hundred`);
	if (rest) parts.push(parts.length ? `and ${underHundred(rest)}` : underHundred(rest));
	return parts.join(" ") || "zero";
};

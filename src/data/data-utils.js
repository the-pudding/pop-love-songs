import {
	LOVE_SONG_TYPE_CONSTANTS,
	SONG_DATA_COLUMNS_ENUM
} from "./data-constants";
import { MIN_DATE } from "./songs-data";
import { wholePercent } from "./rounding";

export const PERFORMER_LIST_DELIMITER = "|";
// A leader's own band is listed after the leader with this mark: "Kool|& The Gang|" (written by tasks/receive-data.js).
const OWN_BAND_MARK = "& ";
const listedPerformers = (song) =>
	(song[SONG_DATA_COLUMNS_ENUM.performers_list_str] || "")
		.split(PERFORMER_LIST_DELIMITER)
		.filter((p) => p !== "");

/** Curly quotes and apostrophes, as in the text. The data has straight ones: use this only where a name is shown. */
export const curlyQuotes = (text = "") =>
	text
		.replace(/(^|\s)'(\w{2,})'(?=\s|$)/g, "$1‘$2’") // Oran 'Juice' Jones, but not Rock 'N' Roll
		.replace(/['`]/g, "’")
		.replace(/(^|[\s(]|[a-z](?="[A-Z]))"/g, "$1“")
		.replace(/"/g, "”");

/** Straight quotes and lower case, for matching what someone types (phones type curly ones) with the data. */
export const searchable = (text = "") =>
	text.replace(/[‘’`]/g, "'").replace(/[“”]/g, '"').toLowerCase();

/** Every artist on the song, for search and highlighting: ["Kool", "The Gang"]. */
export const getArrayOfPerformers = (song) =>
	listedPerformers(song).map((p) =>
		p.startsWith(OWN_BAND_MARK) ? p.slice(OWN_BAND_MARK.length) : p
	);

/** The song's artists as text, a band joined to its leader: "Stevie Nicks, Tom Petty & The Heartbreakers". */
export const formatPerformersForDisplay = (song) =>
	curlyQuotes(
		listedPerformers(song)
			.map((p, index) =>
				index === 0 ? p : p.startsWith(OWN_BAND_MARK) ? ` ${p}` : `, ${p}`
			)
			.join("")
	);

export const formatYearForDisplay = (year) => {
	return Math.floor(year);
};

export const abbreviateYearForDisplay = (year) => {
	const shortNumber = Math.floor(year % 100);
	return `’${shortNumber > 9 ? shortNumber : "0" + shortNumber}`;
};

export const formatSongTitleForDisplay = (title = "") =>
	curlyQuotes(title.split("(")[0].trim().split("/")[0].trim()); // songs get super long when they're like "San Francisco (Be Sure to Wear Flowers in Your Hair)"

export const loveSongDecadeChangeAriaLabel = (decade, percentage) =>
	`The ${decade}s were ${percentage}% love songs.`;

export const songInAnnotations = (song, songAnnotations) => {
	const { offsetAnnotations = [], adjacentAnnotations = [] } =
		songAnnotations || {};

	const matchingOffsetAnnotation = offsetAnnotations.find(
		({ song: annotationSongName, year }) =>
			annotationSongName === song[SONG_DATA_COLUMNS_ENUM.song] &&
			year ===
				Math.floor(song[SONG_DATA_COLUMNS_ENUM.hot_100_debut_date_as_decimal])
	);
	const matchingAdjacentAnnotation = adjacentAnnotations.find(
		({ song: annotationSongName, year }) =>
			annotationSongName === song[SONG_DATA_COLUMNS_ENUM.song] &&
			year ===
				Math.floor(song[SONG_DATA_COLUMNS_ENUM.hot_100_debut_date_as_decimal])
	);

	if (matchingOffsetAnnotation) {
		return {
			...matchingOffsetAnnotation,
			offsetAnnotation: true
		};
	}
	if (matchingAdjacentAnnotation) {
		return {
			...matchingAdjacentAnnotation,
			adjacentAnnotation: true
		};
	}

	return false;
};

// Cuz manuallySetPositions is actually just combined inner data from multiple song annotations
export const songInManuallySetPositions = (song, manuallySetPositions) =>
	manuallySetPositions.find(
		({ song: annotationSongName, year }) =>
			annotationSongName === song[SONG_DATA_COLUMNS_ENUM.song] &&
			year ===
				Math.floor(song[SONG_DATA_COLUMNS_ENUM.hot_100_debut_date_as_decimal])
	);

export const getSixtiesYScreenPercentage = (coordsForLoveTypes) => {
	return coordsForLoveTypes
		.find(
			({ loveSongType }) =>
				+loveSongType === LOVE_SONG_TYPE_CONSTANTS.notALoveSong
		)
		.svgCoords.find(({ x }) => x === MIN_DATE).y0;
};

export const getModernYScreenPercentage = (coordsForLoveTypes) => {
	return coordsForLoveTypes
		.find(
			({ loveSongType }) =>
				loveSongType === LOVE_SONG_TYPE_CONSTANTS.notALoveSong
		)
		.svgCoords.at(-1).y0;
};

/** From a height on the chart (0 is the top) to the love-song share it marks, as a whole percentage. */
export const displayLoveSongPercentage = (yScreenPercentage) =>
	wholePercent(1 - yScreenPercentage);

// A region's start and stop are the first and last YEARS it covers, while songs are dated with decimals.
// So a song from mid-1969 (1969.5) belongs to the region that stops in 1969.
export const songIsInTimeRegion = (song, { start, stop }) => {
	const songYear = Math.floor(
		song[SONG_DATA_COLUMNS_ENUM.hot_100_debut_date_as_decimal]
	);
	return songYear >= Math.floor(start) && songYear <= Math.floor(stop);
};

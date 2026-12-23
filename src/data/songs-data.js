import rawSongsData from "$data/pop-love-songs-data.json";
import { SONG_DATA_COLUMNS_ENUM } from "$data/data-constants.js";

// The x axis runs from the earliest Hot 100 debut in the data to the last chart week.
// MIN_DATE comes from the data (rows are ordered by debut); update MAX_DATE when the data is extended.
export const MIN_DATE = Math.min(
	...rawSongsData.map(
		(row) => row[SONG_DATA_COLUMNS_ENUM.hot_100_debut_date_as_decimal]
	)
); // 1958.59, the first chart week (1958-08-02 in the data)
export const MAX_DATE = 2026.99; // last chart week in the data: 2026-12-26 (year + day of year / 365, to 2 places)

// Wrap each array in an object (to which force simulation will attach properties)
const wrappedData = rawSongsData.map((song, songIndex) => ({
	song,
	songIndex // for fast lookup, since data derivations are kept in the order of the data
}));

export default wrappedData;

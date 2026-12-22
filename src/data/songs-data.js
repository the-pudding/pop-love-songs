import rawSongsData from "$data/pop-love-songs-data.json";

// NOTE: update these if you ever expand the data range
export const MIN_DATE = 1958.59;
export const MAX_DATE = 2026.97; // last chart week in the data: 2026-12-19

// Wrap each array in an object (to which force simulation will attach properties)
const wrappedData = rawSongsData.map((song, songIndex) => ({
	song,
	songIndex // for fast lookup, since data derivations are kept in the order of the data
}));

export default wrappedData;

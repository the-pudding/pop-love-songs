import variables from "$data/variables.json";

export const SONG_DATA_COLUMNS_ENUM = {
	performers_list_str: 0,
	song: 1,
	hot_100_debut_date_as_decimal: 2,
	love_song_sub_type: 3,
	total_weeks_in_top_10: 4
};

export const LOVE_SONG_TYPE_TO_DISPLAY_TEXT_MAP = {
	0: "Non-love song",
	1: "Serenade",
	2: "Heartache",
	3: "It’s Complicated",
	4: "Pursuit",
	5: "Good Riddance",
	6: "Sexual Confidence",
	7: "Love Song for the Self"
};
export const LOVE_SONG_TYPE_CONSTANTS = {
	notALoveSong: 0,
	serenade: 1,
	heartache: 2,
	itsComplicated: 3,
	pursuit: 4,
	goodRiddance: 5,
	sexualConfidence: 6,
	loveSongForTheSelf: 7
};

// Object keys are strings: Object.keys/entries on these maps return "0".."7", not numbers.
export const LOVE_SONG_TYPE_COLOR_MAP = {
	// Note: colors are all hex values, so we can easily tack on opacity later when needed
	[LOVE_SONG_TYPE_CONSTANTS.notALoveSong]: variables.color["not-a-love-song"],
	[LOVE_SONG_TYPE_CONSTANTS.serenade]: variables.color.serenade,
	[LOVE_SONG_TYPE_CONSTANTS.heartache]: variables.color["heartache"],
	[LOVE_SONG_TYPE_CONSTANTS.sexualConfidence]:
		variables.color["sexual-confidence"],
	[LOVE_SONG_TYPE_CONSTANTS.itsComplicated]: variables.color["its-complicated"],
	[LOVE_SONG_TYPE_CONSTANTS.goodRiddance]: variables.color["good-riddance"],
	[LOVE_SONG_TYPE_CONSTANTS.loveSongForTheSelf]:
		variables.color["love-song-for-the-self"],
	[LOVE_SONG_TYPE_CONSTANTS.pursuit]: variables.color["pursuit"]
};

export const ACCESSIBLY_CONTRASTING_COLOR_MAP = {
	[LOVE_SONG_TYPE_CONSTANTS.notALoveSong]:
		variables.color["a11y-contrast"]["not-a-love-song"],
	[LOVE_SONG_TYPE_CONSTANTS.serenade]:
		variables.color["a11y-contrast"]["serenade"],
	[LOVE_SONG_TYPE_CONSTANTS.heartache]:
		variables.color["a11y-contrast"]["heartache"],
	[LOVE_SONG_TYPE_CONSTANTS.sexualConfidence]:
		variables.color["a11y-contrast"]["sexual-confidence"],
	[LOVE_SONG_TYPE_CONSTANTS.itsComplicated]:
		variables.color["a11y-contrast"]["its-complicated"],
	[LOVE_SONG_TYPE_CONSTANTS.goodRiddance]:
		variables.color["a11y-contrast"]["good-riddance"],
	[LOVE_SONG_TYPE_CONSTANTS.loveSongForTheSelf]:
		variables.color["a11y-contrast"]["love-song-for-the-self"],
	[LOVE_SONG_TYPE_CONSTANTS.pursuit]:
		variables.color["a11y-contrast"]["pursuit"]
};

export const TEXT_SHADOW_COLOR_MAP = {
	// No entry for notALoveSong: variables.json defines no text-shadow color for it
	[LOVE_SONG_TYPE_CONSTANTS.serenade]:
		variables.color["text-shadow"]["serenade"],
	[LOVE_SONG_TYPE_CONSTANTS.heartache]:
		variables.color["text-shadow"]["heartache"],
	[LOVE_SONG_TYPE_CONSTANTS.sexualConfidence]:
		variables.color["text-shadow"]["sexual-confidence"],
	[LOVE_SONG_TYPE_CONSTANTS.itsComplicated]:
		variables.color["text-shadow"]["its-complicated"],
	[LOVE_SONG_TYPE_CONSTANTS.goodRiddance]:
		variables.color["text-shadow"]["good-riddance"],
	[LOVE_SONG_TYPE_CONSTANTS.loveSongForTheSelf]:
		variables.color["text-shadow"]["love-song-for-the-self"],
	[LOVE_SONG_TYPE_CONSTANTS.pursuit]: variables.color["text-shadow"]["pursuit"]
};
const HEX_OPACITY_POSTFIX = "40"; // 25% opacity
export const UNSELECTED_LOVE_SONG_TYPE_COLOR_MAP = Object.fromEntries(
	Object.entries(LOVE_SONG_TYPE_COLOR_MAP).map(([key, value]) => [
		key,
		`${value}${HEX_OPACITY_POSTFIX}`
	])
);

export const LOVE_SONG_TYPES = Object.values(LOVE_SONG_TYPE_CONSTANTS);

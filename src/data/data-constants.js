import variables from "$data/variables.json";

export const SONG_DATA_COLUMNS_ENUM = {
	performers_list_str: 0,
	song: 1,
	date_as_decimal: 2,
	love_song_sub_type: 3,
	total_weeks_in_top_10: 4
};


export const LOVE_SONG_TYPE_TO_DISPLAY_TEXT_MAP = {
	0: "Non-love song",
	1: "Serenade",
	2: "Heartache",
	3: "It's Complicated",
	4: "Pursuit",
	5: "Good Riddance",
	6: "Platonic Love",
	7: "Sexual Confidence",
	8: "Love Song for the Self"
};

const update = {
	0: "",
	1: "Serenade",
	2: "Longing & Heartbreak",
	3: "It's Complicated",
	4: "Courtship & Anticipation",
	5: "Good Riddance",
	6: "Platonic Love",
	7: "Sexual Conquest",
	8: "Love Song for the Self"
};

export const LOVE_SONG_TYPE_CONSTANTS = {
	notALoveSong: 0,
	serenade: 1,
	heartache: 2,
	itsComplicated: 3,
	pursuit: 4,
	goodRiddance: 5,
	platonicLove: 6,
	sexualConfidence: 7,
	loveSongForTheSelf: 8
};

// Note: This is bug-central: when you set an integer as a key, it gets converted to a string.
// Oddly, JS also converts an attempt to access with obj[0] to obj["0"] LOL, so it kinda works.
// ... except when you try to do things like Object.keys to get the keys, which will return strings.
// I'll try and pre-empt this by doing any such conversion here, carefully.
export const LOVE_SONG_TYPE_COLOR_MAP = {
	// Note: colors are all hex values, so we can easily tack on opacity later when needed
	[LOVE_SONG_TYPE_CONSTANTS.notALoveSong]: variables.color["not-a-love-song"],
	[LOVE_SONG_TYPE_CONSTANTS.serenade]: variables.color.serenade,
	[LOVE_SONG_TYPE_CONSTANTS.heartache]: variables.color["heartache"],
	[LOVE_SONG_TYPE_CONSTANTS.itsComplicated]: variables.color["its-complicated"],
	[LOVE_SONG_TYPE_CONSTANTS.pursuit]: variables.color["pursuit"],
	[LOVE_SONG_TYPE_CONSTANTS.goodRiddance]: variables.color["good-riddance"],
	[LOVE_SONG_TYPE_CONSTANTS.platonicLove]: variables.color["platonic-love"],
	[LOVE_SONG_TYPE_CONSTANTS.sexualConfidence]:
		variables.color["sexual-confidence"],
	[LOVE_SONG_TYPE_CONSTANTS.loveSongForTheSelf]:
		variables.color["love-song-for-the-self"]
};

export const ACCESSIBLY_CONTRASTING_COLOR_MAP = {
	[LOVE_SONG_TYPE_CONSTANTS.notALoveSong]:
		variables.color["a11y-contrast"]["not-a-love-song"],
	[LOVE_SONG_TYPE_CONSTANTS.serenade]:
		variables.color["a11y-contrast"]["serenade"],
	[LOVE_SONG_TYPE_CONSTANTS.heartache]:
		variables.color["a11y-contrast"]["heartache"],
	[LOVE_SONG_TYPE_CONSTANTS.itsComplicated]:
		variables.color["a11y-contrast"]["its-complicated"],
	[LOVE_SONG_TYPE_CONSTANTS.pursuit]:
		variables.color["a11y-contrast"]["pursuit"],
	[LOVE_SONG_TYPE_CONSTANTS.goodRiddance]:
		variables.color["a11y-contrast"]["good-riddance"],
	[LOVE_SONG_TYPE_CONSTANTS.platonicLove]:
		variables.color["a11y-contrast"]["platonic-love"],
	[LOVE_SONG_TYPE_CONSTANTS.sexualConfidence]:
		variables.color["a11y-contrast"]["sexual-confidence"],
	[LOVE_SONG_TYPE_CONSTANTS.loveSongForTheSelf]:
		variables.color["a11y-contrast"]["love-song-for-the-self"]
};

export const TEXT_SHADOW_COLOR_MAP = {
	// We don't need it for this color (and didn't set it in the variables.json file)
	// [LOVE_SONG_TYPE_CONSTANTS.notALoveSong]: variables.color["text-shadow"]["not-a-love-song"],
	[LOVE_SONG_TYPE_CONSTANTS.serenade]:
		variables.color["text-shadow"]["serenade"],
	[LOVE_SONG_TYPE_CONSTANTS.heartache]:
		variables.color["text-shadow"]["heartache"],
	[LOVE_SONG_TYPE_CONSTANTS.itsComplicated]:
		variables.color["text-shadow"]["its-complicated"],
	[LOVE_SONG_TYPE_CONSTANTS.pursuit]: variables.color["text-shadow"]["pursuit"],
	[LOVE_SONG_TYPE_CONSTANTS.goodRiddance]:
		variables.color["text-shadow"]["good-riddance"],
	[LOVE_SONG_TYPE_CONSTANTS.platonicLove]:
		variables.color["text-shadow"]["platonic-love"],
	[LOVE_SONG_TYPE_CONSTANTS.sexualConfidence]:
		variables.color["text-shadow"]["sexual-confidence"],
	[LOVE_SONG_TYPE_CONSTANTS.loveSongForTheSelf]:
		variables.color["text-shadow"]["love-song-for-the-self"]
};
const HEX_OPACITY_POSTFIX = "40"; // 25% opacity
const PLATONIC_LOVE_OPACITY_POSTFIX = "FF"; // 100% opacity

export const UNSELECTED_LOVE_SONG_TYPE_COLOR_MAP = Object.fromEntries(
	Object.entries(LOVE_SONG_TYPE_COLOR_MAP).map(([key, value]) => [
		key,
		key === LOVE_SONG_TYPE_CONSTANTS.platonicLove.toString()
			? `${value}${PLATONIC_LOVE_OPACITY_POSTFIX}`
			: `${value}${HEX_OPACITY_POSTFIX}`
	])
);

export const LOVE_SONG_TYPES = Object.values(LOVE_SONG_TYPE_CONSTANTS);

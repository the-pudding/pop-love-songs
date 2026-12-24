// No imports, so the scripts in tasks/ can use it too.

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

/** Any text in the piece's punctuation style: curly quotes, "…" and "—". */
export const typeset = (text = "") =>
	curlyQuotes(text)
		.replace(/\.\.\./g, "…")
		.replace(/\s*--\s*/g, "—");

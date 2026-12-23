// Takes the piece's data from foundational-billboard-hits-data and writes two files in src/data. Top 10 songs only.
//
//   npm run receive
//
// It reads a clone of that repo beside this one; set FOUNDATIONAL_DATA to its path if it is elsewhere. That repo knows
// nothing about this one. Read there:
//   labels/export/love_song_labels.csv   the songs, their labels, debut and weeks in the Top 10
//   labels/data/labels_checked.csv       model and human labels, for the accuracy figures
//   charts/data/songs_top20.csv          the charts' own spelling of song and performer
//   charts/data/hot100.csv, build.json   the chart weeks
//
// pop-love-songs-data.json: ["Performer|Performer|", title, debut as a decimal year, label code, weeks in the Top 10],
// by date. A song's date is its chart debut, its first week anywhere on the Hot 100, even when it reached the Top 10
// years later (a Christmas standard sits at its first release, with all its Top 10 weeks).
//
// copy-figures.json: every figure the text quotes, already rounded and formatted as the text shows it. See figures().
//
// Date overrides are an editorial choice of this piece: src/data/date-overrides.csv (song, performer, piece_date,
// reason). Each moves one song's date to a later chart week, at most 8 weeks after its debut.
//
// Performer lists, in tasks/receive-data, first hit wins:
//   1. published-performers.csv: the first release's list for the same song, then for the same credit (it has hand
//      fixes that the next file lacks)
//   2. performer-lists-first-release.csv: the first release's list per credit
//   3. performer-lists-new.csv: credits since then. A credit in none of them stops the script: add it here.
// They are looked up by the charts' performer, then 2 and 3 by the shown credit. performer-additions.csv then appends
// artists that only the shown credit names.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { csvParse, group, rollup, sum } from "d3";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const UPSTREAM = path.resolve(
	process.env.FOUNDATIONAL_DATA ||
		path.join(ROOT, "../foundational-billboard-hits-data")
);
const INPUTS = path.join(ROOT, "tasks/receive-data");
const OUT = path.join(ROOT, "src/data/pop-love-songs-data.json");
const FIGURES = path.join(ROOT, "src/data/copy-figures.json");
const OVERRIDES = path.join(ROOT, "src/data/date-overrides.csv");

const MAX_OVERRIDE_WEEKS = 8;

// The piece's codes. The data repo's label_code differs: there 6 is Platonic Love, 7 Sexual Confidence, 8 Love Song for
// the Self. The piece has no Platonic Love: it counts as a non-love song.
const CODES = new Map([
	["Non-love song", 0],
	["Platonic Love", 0],
	["Serenade", 1],
	["Heartache", 2],
	["It's Complicated", 3],
	["Pursuit", 4],
	["Good Riddance", 5],
	["Sexual Confidence", 6],
	["Love Song for the Self", 7]
]);

class Stop extends Error {}
const stop = (message) => {
	throw new Stop(message);
};

function read(file) {
	if (!fs.existsSync(file)) {
		stop(
			`${file} not found. The data comes from a clone of foundational-billboard-hits-data beside this repo, or at FOUNDATIONAL_DATA.`
		);
	}
	return fs.readFileSync(file, "utf8");
}
const readCsv = (file, columns) => {
	const rows = csvParse(read(file));
	const missing = columns.filter((c) => !rows.columns.includes(c));
	if (missing.length) stop(`${file} has no column ${missing.join(", ")}`);
	return rows;
};
const upstream = (file, columns) => readCsv(path.join(UPSTREAM, file), columns);
const input = (file, columns) => readCsv(path.join(INPUTS, file), columns);

/** Rows by a column that must not repeat. */
function index(rows, key, name) {
	const map = new Map(rows.map((r) => [r[key], r]));
	if (map.size !== rows.length) stop(`${name}: a ${key} is listed twice`);
	return map;
}

// ---------- numbers and dates ----------

/** Rounds to a whole number, halves to the even one. */
function roundHalfEven(x) {
	const floor = Math.floor(x);
	const rest = x - floor;
	if (rest !== 0.5) return rest < 0.5 ? floor : floor + 1;
	return floor % 2 === 0 ? floor : floor + 1;
}
const percent = (x) => `${roundHalfEven(x * 100)}%`;
const nearest = (n, step) => Math.trunc(n / step + 0.5) * step;
const thousands = (n) => n.toLocaleString("en-US");

const DAY = 24 * 60 * 60 * 1000;
function parseDate(text) {
	const date = new Date(`${text}T00:00:00Z`);
	if (
		!/^\d{4}-\d{2}-\d{2}$/.test(text) ||
		Number.isNaN(date.getTime()) ||
		date.toISOString().slice(0, 10) !== text
	) {
		stop(`"${text}" is not a date like 2020-01-04`);
	}
	return date;
}
const monthName = (date) =>
	date.toLocaleString("en-US", { month: "long", timeZone: "UTC" });

/** Year + day of year / 365, to two places: the formula behind the export's chart_debut_decimal. */
function decimalYear(date) {
	const year = date.getUTCFullYear();
	const dayOfYear = (date.getTime() - Date.UTC(year, 0, 1)) / DAY + 1;
	return roundHalfEven((year + dayOfYear / 365) * 100) / 100;
}

const ONES =
	"zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(
		" "
	);
const TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split(
	" "
);

/** 5300 -> "five thousand three hundred", 1070 -> "one thousand and seventy", 85 -> "eighty five", as the text writes them. */
function words(n) {
	const under100 = (k) =>
		k < 20
			? ONES[k]
			: TENS[Math.floor(k / 10)] + (k % 10 ? ` ${ONES[k % 10]}` : "");
	const parts = [];
	if (n >= 1000) parts.push(`${under100(Math.floor(n / 1000))} thousand`);
	if (n % 1000 >= 100)
		parts.push(`${ONES[Math.floor((n % 1000) / 100)]} hundred`);
	if (n % 100) parts.push((parts.length ? "and " : "") + under100(n % 100));
	return parts.join(" ");
}

// ---------- the songs ----------

function loadSongs() {
	const charts = index(
		upstream("charts/data/songs_top20.csv", ["song_id", "song", "performer"]),
		"song_id",
		"songs_top20.csv"
	);
	const songs = upstream("labels/export/love_song_labels.csv", [
		"song_id",
		"song",
		"performer",
		"chart_debut",
		"chart_debut_decimal",
		"first_top10_date",
		"weeks_top10",
		"label"
	]).filter((d) => d.first_top10_date !== "");
	index(songs, "song_id", "love_song_labels.csv");
	return songs.map((d) => {
		const chart = charts.get(d.song_id);
		if (!chart) stop(`songs_top20.csv has no "${d.song_id}"`);
		if (!CODES.has(d.label)) stop(`"${d.song_id}": unknown label "${d.label}"`);
		const date = Number(d.chart_debut_decimal);
		const weeks = Number(d.weeks_top10);
		if (!(date > 0)) stop(`"${d.song_id}" has no debut date`);
		if (!(Number.isInteger(weeks) && weeks > 0))
			stop(`"${d.song_id}" has no weeks in the Top 10`);
		return {
			id: d.song_id,
			// the shown text
			title: d.song,
			credit: d.performer,
			// the charts' keys
			song: chart.song,
			performer: chart.performer,
			debut: d.chart_debut,
			date,
			code: CODES.get(d.label),
			weeks
		};
	});
}

/** Moves the songs in date-overrides.csv to their piece_date; stops on anything doubtful.
 * A row names its song by the charts' or the shown title and performer. */
function applyDateOverrides(songs) {
	if (!fs.existsSync(OVERRIDES)) return;
	const chartWeeks = new Set(
		upstream("charts/data/hot100.csv", ["chart_date"]).map((d) => d.chart_date)
	);
	const overrides = readCsv(OVERRIDES, [
		"song",
		"performer",
		"piece_date",
		"reason"
	]);
	for (const o of overrides) {
		const fail = (why) => stop(`date-overrides.csv: "${o.song}" ${why}`);
		const hits = songs.filter(
			(d) =>
				(d.song === o.song && d.performer === o.performer) ||
				(d.title === o.song && d.credit === o.performer)
		);
		if (hits.length !== 1)
			fail(
				`by "${o.performer}" matches ${hits.length} songs in the piece, not 1`
			);
		const [song] = hits;
		const when = parseDate(o.piece_date);
		const days = (when - parseDate(song.debut)) / DAY;
		if (!(days >= 0 && days <= 7 * MAX_OVERRIDE_WEEKS))
			fail(
				`piece_date ${o.piece_date} must be from its debut ${song.debut} to ${MAX_OVERRIDE_WEEKS} weeks after`
			);
		if (!chartWeeks.has(o.piece_date))
			fail(`piece_date ${o.piece_date} is not a chart week`);
		if (!o.reason.trim()) fail("needs a reason");
		song.date = decimalYear(when);
		console.log(
			`date override: ${o.song} (${o.performer}) ${song.debut} -> ${o.piece_date}`
		);
	}
}

function addPerformers(songs) {
	const published = index(
		input("published-performers.csv", ["song_id", "performers"]),
		"song_id",
		"published-performers.csv"
	);
	// the list most of a credit's published songs have
	const byCredit = new Map();
	for (const [performer, theirs] of group(songs, (d) => d.performer)) {
		const lists = theirs
			.map((d) => published.get(d.id)?.performers)
			.filter((list) => list !== undefined);
		const counts = [
			...rollup(
				lists,
				(v) => v.length,
				(list) => list
			)
		];
		if (counts.length)
			byCredit.set(performer, counts.sort((a, b) => b[1] - a[1])[0][0]);
	}
	const [old, recent] = [
		"performer-lists-first-release.csv",
		"performer-lists-new.csv"
	].map((file) =>
		index(input(file, ["performer", "performers_list_str"]), "performer", file)
	);
	const list = (source, credit) => source.get(credit)?.performers_list_str;

	const additions = input("performer-additions.csv", [
		"song_id",
		"add_performers",
		"reason"
	]);
	const added = index(additions, "song_id", "performer-additions.csv");
	const ids = new Set(songs.map((d) => d.id));
	const bad = additions.filter((d) => !ids.has(d.song_id) || !d.reason.trim());
	if (bad.length)
		stop(
			`performer-additions.csv: every song_id once, a Top 10 song, with a reason; check ${bad.map((d) => d.song_id).join("; ")}`
		);

	const unlisted = new Set();
	for (const d of songs) {
		const performers =
			published.get(d.id)?.performers ??
			byCredit.get(d.performer) ??
			list(old, d.performer) ??
			list(recent, d.performer) ??
			// credits the charts run together (`DrakeFeaturingFuture`) are listed under the shown credit
			list(old, d.credit) ??
			list(recent, d.credit);
		if (performers === undefined) {
			unlisted.add(d.performer);
			continue;
		}
		d.performers = performers + (added.get(d.id)?.add_performers ?? "");
		if (!d.performers.endsWith("|"))
			stop(`"${d.id}": the performer list "${d.performers}" must end with |`);
	}
	if (unlisted.size)
		stop(
			`add to tasks/receive-data/performer-lists-new.csv: ${[...unlisted].sort().join("; ")}`
		);
}

// ---------- the figures in the text ----------

const FRACTIONS = [
	["a tenth", 1 / 10],
	["a sixth", 1 / 6],
	["a fifth", 1 / 5],
	["a quarter", 1 / 4],
	["a third", 1 / 3],
	["a half", 1 / 2]
];

/** A fall from `before` to `after` in words: the relative drop as the nearest plain fraction, "about" within one
 * percentage point of it, else "nearly" (below) or "more than" (above). 0.169 -> 0.137 is "down by about a fifth". */
function dropWords(before, after) {
	if (!(after < before)) {
		const [from, to] = [before, after].map((x) => `${(x * 100).toFixed(1)}%`);
		stop(
			`the text says the share fell, but it went from ${from} to ${to}: rewrite it`
		);
	}
	const drop = 1 - after / before;
	const [name, fraction] = FRACTIONS.reduce((best, f) =>
		Math.abs(drop - f[1]) < Math.abs(drop - best[1]) ? f : best
	);
	const how =
		Math.abs(drop - fraction) <= 0.01
			? "about"
			: drop < fraction
				? "nearly"
				: "more than";
	return `down by ${how} ${name}`;
}

const PERIODS = [
	"1958-1969",
	"1970s",
	"1980s",
	"1990s",
	"2000s",
	"2010s",
	"2020s"
];
/** The chart's periods: through 1969, then decades. */
const period = (year) =>
	year <= 1969 ? PERIODS[0] : `${Math.floor(Math.min(year, 2020) / 10) * 10}s`;

/** Stops before writing a sentence the data no longer supports. Weeks in the Top 10 per period and type. */
function checkClaims(songs) {
	const weeks = rollup(
		songs,
		(v) => sum(v, (d) => d.weeks),
		(d) => period(Math.trunc(d.date)),
		(d) => d.code
	);
	const of = (type, p) => weeks.get(p)?.get(CODES.get(type)) ?? 0;
	const not = PERIODS.filter((p) => !(of("Heartache", p) > of("Serenade", p)));
	if (not.length)
		stop(
			`the text says Heartache beats Serenade in every decade; not in ${not.join(", ")}`
		);
	const [pursuit, serenade] = [of("Pursuit", "2010s"), of("Serenade", "2010s")];
	if (!(pursuit > serenade))
		stop(
			`the text says Pursuit edges above Serenade in the 2010s; it does not (${pursuit} vs ${serenade} weeks)`
		);
}

// The labeler reads with two types more than the dataset has. An Elegy's sub-label says who died.
const ELEGY = new Map([
	["lover", "Heartache"],
	["family", "Platonic Love"],
	["friend", "Platonic Love"],
	["public figure", "Non-love song"]
]);
function fold(label, subLabel) {
	if (label === "Elegy")
		return (
			ELEGY.get(subLabel) ?? stop(`an Elegy has the sub-label "${subLabel}"`)
		);
	return label === "Love Advice" ? "Non-love song" : label;
}

/** Model against human labels, on the songs whose human label counts for the score. */
function labelAccuracy() {
	const scored = upstream("labels/data/labels_checked.csv", [
		"gold_scored",
		"gold",
		"sub_label",
		"model_label"
	])
		.filter((d) => d.gold_scored === "True" && d.model_label !== "")
		.map((d) => ({
			gold: fold(d.gold, d.sub_label),
			model: fold(d.model_label, "")
		}));
	if (!scored.length) stop("labels_checked.csv has no scored songs");
	const share = (test) => scored.filter(test).length / scored.length;
	const isLove = (label) => label !== "Non-love song";
	return {
		songs: scored.length,
		sameCategory: share((d) => d.model === d.gold),
		loveOrNot: share((d) => isLove(d.model) === isLove(d.gold))
	};
}

/** The text's figures. Song counts per type: nearest 10 (exact under 100). Shares: weeks in the Top 10 held by the types
 * the text has introduced so far, songs that debuted 1958-1969 vs 2020 on, whole percent. The total: exact, nearest 100
 * and 1,000. */
function figures(songs) {
	checkClaims(songs);

	const build = JSON.parse(read(path.join(UPSTREAM, "charts/data/build.json")));
	const first = parseDate(build.counts.first_week);
	const last = parseDate(build.counts.last_week);
	const monthAndYear = (date) => `${monthName(date)} ${date.getUTCFullYear()}`;

	const perType = rollup(
		songs,
		(v) => v.length,
		(d) => d.code
	);
	const about = (code) => {
		const n = perType.get(code) ?? stop(`no song has label code ${code}`);
		return n < 100 ? n : nearest(n, 10);
	};
	const share = (codes, inPeriod) => {
		const theirs = songs.filter((d) => inPeriod(Math.trunc(d.date)));
		const held = theirs.filter((d) => codes.includes(d.code));
		return sum(held, (d) => d.weeks) / sum(theirs, (d) => d.weeks);
	};
	const sixties = (year) => year <= 1969;
	const twenties = (year) => year >= 2020;

	const blindingLights =
		songs.find(
			(d) =>
				d.title === "Blinding Lights" && d.performers.startsWith("The Weeknd|")
		) ?? stop('the text quotes "Blinding Lights", which is not in the data');
	const accuracy = labelAccuracy();

	const out = {
		songs: thousands(songs.length),
		songsRounded: thousands(nearest(songs.length, 100)),
		songsRoundedWords: words(nearest(songs.length, 100)),
		songsThousandsWords: words(nearest(songs.length, 1000)),
		loveSongTypesWords: words(new Set(CODES.values()).size - 1),
		firstYear: String(Math.trunc(songs[0].date)),
		lastYear: String(Math.trunc(songs.at(-1).date)),
		firstChartMonth: monthAndYear(first),
		lastChartMonth: monthAndYear(last),
		lastChartDate: `${monthName(last)} ${last.getUTCDate()}, ${last.getUTCFullYear()}`,
		lastWeeksFromSecondScrape: String(build.weeks_after_main_source.length),
		blindingLightsWeeks: String(blindingLights.weeks),
		labelAccuracySongs: String(accuracy.songs),
		labelAccuracySameCategory: percent(accuracy.sameCategory),
		labelAccuracyLoveOrNot: percent(accuracy.loveOrNot)
	};
	for (const [name, code] of [
		["serenade", 1],
		["heartache", 2],
		["itsComplicated", 3],
		["pursuit", 4],
		["goodRiddance", 5],
		["sexualConfidence", 6],
		["loveSongForTheSelf", 7]
	]) {
		out[`${name}SongsWords`] = words(about(code));
	}
	out.serenadeSongs = String(about(1));
	out.serenadeDrop1960sTo2020s = dropWords(
		share([1], sixties),
		share([1], twenties)
	);
	// The text adds types in this order: Serenade, Heartache, Pursuit, It's Complicated, Good Riddance, Love Song for the Self.
	for (const [name, codes] of [
		["serenade", [1]],
		["withHeartache", [1, 2]],
		["withLoveSongForTheSelf", [1, 2, 4, 3, 5, 7]]
	]) {
		out[`${name}Share1960s`] = percent(share(codes, sixties));
		out[`${name}Share2020s`] = percent(share(codes, twenties));
	}
	return out;
}

// ---------- write ----------

/** JSON with everything outside printable ASCII escaped, as the data file has always been written. */
const ascii = (value) =>
	JSON.stringify(value).replace(
		/[\u007f-\uffff]/g,
		(c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`
	);
/** A year that falls on a whole number keeps its ".0" (1970.0), as the data file has always been written. */
const decimal = (x) => (Number.isInteger(x) ? `${x}.0` : String(x));
const row = (d) =>
	`[${ascii(d.performers)},${ascii(d.title)},${decimal(d.date)},${d.code},${d.weeks}]`;

function main() {
	const songs = loadSongs();
	applyDateOverrides(songs);
	addPerformers(songs);
	songs.sort(
		(a, b) =>
			a.date - b.date || Buffer.compare(Buffer.from(a.id), Buffer.from(b.id))
	);
	// both are made before either is written, so a stop leaves the two files as they were
	const data = `[${songs.map(row).join(",")}]`;
	const copyFigures = JSON.stringify(figures(songs), null, "\t") + "\n";
	fs.writeFileSync(OUT, data);
	fs.writeFileSync(FIGURES, copyFigures);
	console.log(
		`${path.basename(OUT)}: ${songs.length} songs, ${songs[0].date} to ${songs.at(-1).date}`
	);
	console.log(`${path.basename(FIGURES)}: ${copyFigures}`);
}

try {
	main();
} catch (error) {
	if (!(error instanceof Stop)) throw error;
	console.error(`Stopped, nothing written. ${error.message}`);
	process.exitCode = 1;
}

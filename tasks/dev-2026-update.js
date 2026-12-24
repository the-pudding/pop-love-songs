// Writes src/routes/dev/2026-update/report.json: every number on the /dev/2026-update review page.
//
// Compares three versions of the piece:
//   before  = the November 2024 release that pudding.cool serves (commit 23e340e), saved under baseline/2024-11-release
//   draft   = the piece just before the December 21-22 round of changes (commit 5e02bbe), saved under baseline/2026-12-20-draft
//   after   = the current working tree (src/data, src/stores)
// Run with `npm run dev-2026-update`. Needs no network and no git.
import fs from "fs";
import path from "path";
import { execSync } from "child_process";
import { fileURLToPath } from "url";
import { roundDecimals, roundTo, wholePercent } from "../src/data/rounding.js";
import { typeset } from "../src/data/typography.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ROUTE = path.join(ROOT, "src/routes/dev/2026-update");
const BEFORE_DIR = path.join(ROUTE, "baseline/2024-11-release");
const DRAFT_DIR = path.join(ROUTE, "baseline/2026-12-20-draft");
const read = (p) => fs.readFileSync(p, "utf8");
const readJson = (p) => JSON.parse(read(p));

// ---------- constants that mirror the piece's code ----------
const TYPES = [
	{
		code: 0,
		key: "notALoveSong",
		name: "Non-love song",
		css: "not-a-love-song"
	},
	{ code: 1, key: "serenade", name: "Serenade", css: "serenade" },
	{ code: 2, key: "heartache", name: "Heartache", css: "heartache" },
	{
		code: 3,
		key: "itsComplicated",
		name: "It's Complicated",
		css: "its-complicated"
	},
	{ code: 4, key: "pursuit", name: "Pursuit", css: "pursuit" },
	{ code: 5, key: "goodRiddance", name: "Good Riddance", css: "good-riddance" },
	{
		code: 6,
		key: "sexualConfidence",
		name: "Sexual Confidence",
		css: "sexual-confidence"
	},
	{
		code: 7,
		key: "loveSongForTheSelf",
		name: "Love Song for the Self",
		css: "love-song-for-the-self"
	}
];
const variables = readJson(path.join(ROOT, "src/data/variables.json"));
TYPES.forEach((t) => (t.color = variables.color[t.css]));
const LOVE_TYPES = TYPES.filter((t) => t.code !== 0).map((t) => t.code);
const NAME = Object.fromEntries(TYPES.map((t) => [t.code, t.name]));
const [PERF, TITLE, DATE, TYPE, WEEKS] = [0, 1, 2, 3, 4];

const PERIODS = [
	{ label: "1958–69", start: 1958, stop: 1969 },
	{ label: "1970s", start: 1970, stop: 1979 },
	{ label: "1980s", start: 1980, stop: 1989 },
	{ label: "1990s", start: 1990, stop: 1999 },
	{ label: "2000s", start: 2000, stop: 2009 },
	{ label: "2010s", start: 2010, stop: 2019 },
	{ label: "2020s", start: 2020, stop: 2029 }
];
// The 2024 release kept a song in a period only if its decimal date was <= the stop YEAR (e.g. 1979.5 > 1979),
// so songs dated in the last year of each period fell out of every band. Its first period started at 1958.59
// and its last stopped at 2023.75 (MIN_DATE / MAX_DATE in its songs-data.js).
const periodIndexOld = (d) =>
	PERIODS.findIndex((p, i) => {
		const start = i === 0 ? 1958.59 : p.start;
		const stop = i === PERIODS.length - 1 ? 2023.75 : p.stop;
		return d >= start && d <= stop;
	});
// Since December 20, 2026 the piece compares whole years (songIsInTimeRegion in data-utils.js).
const periodIndexNew = (d) =>
	PERIODS.findIndex((p) => Math.floor(d) >= p.start && Math.floor(d) <= p.stop);

// Which love-song types count as love songs on each aggregate (band) step. Mirrors typesTreatedAsNonLoveSongs in
// storySteps.js. The 2024 release revealed Sexual Confidence before Love Song for the Self; the update swaps them.
const T = Object.fromEntries(TYPES.map((t) => [t.key, t.code]));
const upTo = (...keys) => keys.map((k) => T[k]);
const AGG_STEPS_BEFORE = [
	["anAggSnakeChartMakesBoomerBobSeemRight", upTo("serenade")],
	["heartacheDoNotTipTheScales", upTo("serenade", "heartache")],
	["pursuitHasNoEffect", upTo("serenade", "heartache", "pursuit")],
	[
		"itsComplicatedDoesNotTipTheScales",
		upTo("serenade", "heartache", "pursuit", "itsComplicated")
	],
	[
		"goodRiddanceDoesNotTipTheScale",
		upTo("serenade", "heartache", "pursuit", "itsComplicated", "goodRiddance")
	],
	[
		"sexualConfidenceInContext",
		upTo(
			"serenade",
			"heartache",
			"pursuit",
			"itsComplicated",
			"goodRiddance",
			"sexualConfidence"
		)
	],
	["didLoveSongForTheSelfTipTheScales", LOVE_TYPES],
	["theLoveSongIsActuallyRising", LOVE_TYPES],
	["youDecide", LOVE_TYPES]
];
const AGG_STEPS_AFTER = [
	["anAggSnakeChartMakesBoomerBobSeemRight", upTo("serenade")],
	["heartacheDoNotTipTheScales", upTo("serenade", "heartache")],
	["pursuitHasNoEffect", upTo("serenade", "heartache", "pursuit")],
	[
		"itsComplicatedDoesNotTipTheScales",
		upTo("serenade", "heartache", "pursuit", "itsComplicated")
	],
	[
		"goodRiddanceDoesNotTipTheScale",
		upTo("serenade", "heartache", "pursuit", "itsComplicated", "goodRiddance")
	],
	[
		"loveSongForTheSelfInContext",
		LOVE_TYPES.filter((c) => c !== T.sexualConfidence)
	],
	["didSexualConfidenceTipTheScales", LOVE_TYPES],
	["theLoveSongIsActuallyRising", LOVE_TYPES],
	["youDecide", LOVE_TYPES]
];
// Step keys renamed when the reveal order was swapped (old key -> new key).
const RENAMED_STEPS = {
	sexualConfidenceInContext: "didSexualConfidenceTipTheScales",
	didLoveSongForTheSelfTipTheScales: "loveSongForTheSelfInContext"
};

// ---------- load ----------
const before = readJson(path.join(BEFORE_DIR, "pop-love-songs-data.json"));
const draft = readJson(path.join(DRAFT_DIR, "pop-love-songs-data.json"));
const after = readJson(path.join(ROOT, "src/data/pop-love-songs-data.json"));
const figures = readJson(path.join(ROOT, "src/data/copy-figures.json"));

const evalCopy = (src, f) =>
	new Function(
		"f",
		src.replace(/^import .*$/m, "").replace("export default", "return")
	)(f);
const copyBefore = readJson(path.join(BEFORE_DIR, "copy.json"));
const copyDraft = evalCopy(read(path.join(DRAFT_DIR, "copy.js.txt")), {});
const copyAfter = evalCopy(read(path.join(ROOT, "src/data/copy.js")), figures);
// The same copy with every figure replaced by a marker, to find where each figure sits in the text.
const MARK = (k) => `\u2063${k}\u2063`;
const copyMarked = evalCopy(
	read(path.join(ROOT, "src/data/copy.js")),
	Object.fromEntries(Object.keys(figures).map((k) => [k, MARK(k)]))
);

const stepOrder = (src) => {
	const block = src.slice(src.indexOf("const unprocessedStorySteps"));
	return [...block.matchAll(/^\s*steps\.(\w+),?/gm)].map((m) => m[1]);
};
const stepsSrcBefore = read(path.join(BEFORE_DIR, "storySteps.js.txt"));
const stepsSrcDraft = read(path.join(DRAFT_DIR, "storySteps.js.txt"));
const stepsSrcAfter = read(path.join(ROOT, "src/stores/storySteps.js"));
const helperBefore = read(
	path.join(BEFORE_DIR, "forcePositionOptions-helper.js.txt")
);
const helperDraft = read(
	path.join(DRAFT_DIR, "forcePositionOptions-helper.js.txt")
);
const helperAfter = read(
	path.join(ROOT, "src/stores/forcePositionOptions-helper.js")
);
const ORDER_BEFORE = stepOrder(stepsSrcBefore);
const ORDER_AFTER = stepOrder(stepsSrcAfter);

const overridesCsv = read(path.join(ROOT, "src/data/date-overrides.csv"));

// ---------- helpers ----------
const sum = (a) => a.reduce((s, x) => s + x, 0);
const round = (x, d = 1) => roundDecimals(x, d);
const pct = (x) => round(100 * x, 1);
const norm = (s) =>
	s
		.toLowerCase()
		.replace(/&/g, " and ")
		.replace(/[^a-z0-9 ]+/g, " ")
		.replace(/\s+/g, " ")
		.trim();
const tokens = (s) => new Set(norm(s).split(" ").filter(Boolean));
const subset = (a, b) => [...a].every((x) => b.has(x));
// a leader's own band is written "& The Gang" (see tasks/receive-data.js)
const performers = (r) =>
	r[PERF].split("|")
		.filter(Boolean)
		.map((p) => p.replace(/^& /, ""));
const firstPerformer = (r) => norm(performers(r)[0] || "");
// as the piece shows them: a band joined to its leader, "Tom Petty & The Heartbreakers"
const performerText = (r) =>
	r[PERF].split("|")
		.filter(Boolean)
		.map((p, i) => (i === 0 ? p : p.startsWith("& ") ? ` ${p}` : `, ${p}`))
		.join("");
// words that identify an artist, for matching a billing to its corrected spelling ("U.S. Bonds", "Gary U.S. Bonds")
const NAME_STOPWORDS = new Set(
	"the and his her their with featuring feat of a orchestra band chorus singers group".split(
		" "
	)
);
const performerWords = (r) =>
	new Set(
		performers(r)
			.flatMap((p) => norm(p).split(" "))
			.filter((w) => w && !NAME_STOPWORDS.has(w))
	);
const sharesPerformerWord = (a, b) => {
	const wb = performerWords(b);
	return [...performerWords(a)].some((w) => wb.has(w));
};
const MONTHS = [
	"Jan",
	"Feb",
	"Mar",
	"Apr",
	"May",
	"Jun",
	"Jul",
	"Aug",
	"Sep",
	"Oct",
	"Nov",
	"Dec"
];
// Dates are stored as decimal years with two decimals (about 3.7 days), so show them to the month.
const monthOf = (d) => {
	const y = Math.floor(d + 1e-9);
	const m = Math.min(11, Math.floor((d - y) * 12 + 1e-9));
	return `${MONTHS[m]} ${y}`;
};
const song = (r) => ({
	title: r[TITLE],
	performers: performerText(r),
	date: r[DATE],
	month: monthOf(r[DATE]),
	type: r[TYPE],
	weeks: r[WEEKS]
});

// ---------- match songs across versions ----------
// 1) same performers and title (nearest date when a key repeats); 2) leftovers: same lead performer (or one billing
// contains the other) and one title's words contain the other's. Several old rows may land on one new row (a merge).
// 3) leftovers whose artists were respelled or re-billed: the same title, a shared artist word, within three years,
// and a new row that nothing else matched.
const match = (oldRows, newRows) => {
	const key = (r) => r[PERF] + "~" + r[TITLE];
	const byKey = new Map();
	newRows.forEach((r, i) => {
		if (!byKey.has(key(r))) byKey.set(key(r), []);
		byKey.get(key(r)).push(i);
	});
	const oldToNew = new Array(oldRows.length).fill(-1);
	const how = new Array(oldRows.length).fill(null);
	const taken = new Set();
	oldRows.forEach((r, i) => {
		const c = (byKey.get(key(r)) || []).filter((j) => !taken.has(j));
		if (!c.length) return;
		c.sort(
			(a, b) =>
				Math.abs(newRows[a][DATE] - r[DATE]) -
				Math.abs(newRows[b][DATE] - r[DATE])
		);
		oldToNew[i] = c[0];
		how[i] = "same";
		taken.add(c[0]);
	});
	oldRows.forEach((r, i) => {
		if (oldToNew[i] !== -1) return;
		const tr = tokens(r[TITLE]);
		const fp = firstPerformer(r);
		const cands = newRows
			.map((n, j) => ({ n, j }))
			.filter(({ n }) => {
				const fn = firstPerformer(n);
				const perfOk = fn === fp || fn.startsWith(fp) || fp.startsWith(fn);
				const tn = tokens(n[TITLE]);
				return perfOk && (subset(tr, tn) || subset(tn, tr));
			})
			.sort(
				(a, b) => Math.abs(a.n[DATE] - r[DATE]) - Math.abs(b.n[DATE] - r[DATE])
			);
		if (!cands.length) return;
		const j = cands[0].j;
		oldToNew[i] = j;
		const same = cands[0].n[TITLE] === r[TITLE] && cands[0].n[PERF] === r[PERF];
		how[i] = taken.has(j) ? "merged" : same ? "same" : "renamed";
		taken.add(j);
	});
	oldRows.forEach((r, i) => {
		if (oldToNew[i] !== -1) return;
		const t = norm(r[TITLE]);
		const cands = newRows
			.map((n, j) => ({ n, j }))
			.filter(
				({ n, j }) =>
					!taken.has(j) &&
					norm(n[TITLE]) === t &&
					Math.abs(n[DATE] - r[DATE]) <= 3 &&
					sharesPerformerWord(r, n)
			)
			.sort(
				(a, b) => Math.abs(a.n[DATE] - r[DATE]) - Math.abs(b.n[DATE] - r[DATE])
			);
		if (!cands.length) return;
		oldToNew[i] = cands[0].j;
		how[i] = "renamed";
		taken.add(cands[0].j);
	});
	// 4) the rest: within a year of each other, and either the same title once spaces and punctuation are dropped
	// ("Born In The USA", "Born In The U.S.A."; the act may be re-billed, The Jacksons to The Jackson 5) or the same
	// lead artist and first title word ("Fingertips - Pt 2", "Fingertips (Part II)").
	const compact = (t) => norm(t).replace(/ /g, "");
	oldRows.forEach((r, i) => {
		if (oldToNew[i] !== -1) return;
		const cands = newRows
			.map((n, j) => ({ n, j }))
			.filter(
				({ n, j }) =>
					!taken.has(j) &&
					Math.abs(n[DATE] - r[DATE]) <= 1 &&
					(compact(n[TITLE]) === compact(r[TITLE]) ||
						(firstPerformer(n) === firstPerformer(r) &&
							norm(n[TITLE]).split(" ")[0] === norm(r[TITLE]).split(" ")[0]))
			)
			.sort(
				(a, b) => Math.abs(a.n[DATE] - r[DATE]) - Math.abs(b.n[DATE] - r[DATE])
			);
		if (!cands.length) return;
		oldToNew[i] = cands[0].j;
		how[i] = "renamed";
		taken.add(cands[0].j);
	});
	// a row matched by key that also absorbed a fuzzy match is a merge target too
	const hits = {};
	oldToNew.forEach((j) => j >= 0 && (hits[j] = (hits[j] || 0) + 1));
	oldToNew.forEach((j, i) => {
		if (j >= 0 && hits[j] > 1)
			how[i] = how[i] === "same" ? "mergedInto" : "merged";
	});
	const newMatched = new Set(oldToNew.filter((j) => j >= 0));
	return {
		oldToNew,
		how,
		newUnmatched: newRows.map((_, j) => j).filter((j) => !newMatched.has(j))
	};
};

const mBA = match(before, after);
const mBD = match(before, draft);
const mDA = match(draft, after);
const draftOfAfter = new Array(after.length).fill(-1);
mDA.oldToNew.forEach(
	(j, i) => j >= 0 && draftOfAfter[j] === -1 && (draftOfAfter[j] = i)
);

// ---------- song-level changes (before -> after) ----------
const added = mBA.newUnmatched.map((j) => {
	const r = after[j];
	const d = draftOfAfter[j];
	let reason, firstTop10;
	if (d >= 0) {
		firstTop10 = draft[d][DATE]; // the draft dated songs by their first Top 10 week
		reason = firstTop10 > 2023.75 ? "new" : "missing2024";
	} else reason = "split";
	return {
		...song(r),
		reason,
		firstTop10Month: d >= 0 ? monthOf(firstTop10) : null
	};
});
const ADDED_REASONS = {
	new: "Reached the Top 10 after September 2023, where the 2024 data ended",
	missing2024:
		"Was in the Top 10 before October 2023 but missing from the 2024 data (fixed by the cleaned weekly chart table)",
	split:
		"A different record that had been counted as one with an older hit of the same name"
};
const addedBeforeSept2023Debut = added.filter(
	(a) => a.reason === "new" && a.date < 2023.75
);

const groups = {};
mBA.oldToNew.forEach((j, i) => {
	if (j < 0) return;
	(groups[j] = groups[j] || []).push(i);
});
const merged = Object.entries(groups)
	.filter(([, is]) => is.length > 1)
	.map(([j, is]) => ({
		into: song(after[+j]),
		from: is.map((i) => song(before[i]))
	}));
const removed = mBA.oldToNew
	.map((j, i) => (j < 0 ? song(before[i]) : null))
	.filter(Boolean);
// "renamed" is a title change; a change only in how the artists are written is counted under artistNames
const titleRenames = (m, oldRows) =>
	m.oldToNew
		.map((j, i) =>
			j >= 0 && oldRows[i][TITLE] !== after[j][TITLE]
				? { from: song(oldRows[i]), to: song(after[j]) }
				: null
		)
		.filter(Boolean);
const renamed = titleRenames(mBA, before);
// artists as the piece shows them, 2024 against today, one line per distinct change
const artistNames = (() => {
	const byChange = new Map();
	let songs = 0;
	mBA.oldToNew.forEach((j, i) => {
		if (j < 0) return;
		const from = performerText(before[i]);
		const to = performerText(after[j]);
		if (from === to) return;
		songs++;
		const k = from + "\u0000" + to;
		if (!byChange.has(k))
			byChange.set(k, { from, to, songs: 0, example: after[j][TITLE] });
		byChange.get(k).songs++;
	});
	return { songs, changes: [...byChange.values()] };
})();
// splits: one new key with several rows, where the old data had one row under that key
const keyCount = (rows) => {
	const c = {};
	rows.forEach(
		(r) =>
			(c[r[PERF] + "~" + r[TITLE]] = (c[r[PERF] + "~" + r[TITLE]] || 0) + 1)
	);
	return c;
};
const kcB = keyCount(before);
const kcA = keyCount(after);
const split = Object.keys(kcA)
	.filter((k) => kcA[k] > 1 && (kcB[k] || 0) < kcA[k])
	.map((k) => ({
		before: before.filter((r) => r[PERF] + "~" + r[TITLE] === k).map(song),
		after: after.filter((r) => r[PERF] + "~" + r[TITLE] === k).map(song)
	}));

// one-to-one pairs (merges excluded) for label, date and weeks comparisons
const pairs = mBA.oldToNew
	.map((j, i) =>
		j >= 0 && groups[j].length === 1
			? { b: before[i], a: after[j], i, j }
			: null
	)
	.filter(Boolean);

// ---------- labels ----------
const relabelMatrix = TYPES.map((from) =>
	TYPES.map(
		(to) =>
			pairs.filter((p) => p.b[TYPE] === from.code && p.a[TYPE] === to.code)
				.length
	)
);
// every song of each version, new ones included
const songsByType = TYPES.map((t) => {
	const [b, a] = [before, after].map(
		(rows) => rows.filter((s) => s[TYPE] === t.code).length
	);
	return { type: t.code, before: b, after: a };
});
const relabelled = pairs.filter((p) => p.b[TYPE] !== p.a[TYPE]);
const relabelledWeeks = sum(relabelled.map((p) => p.a[WEEKS]));
const pairsWeeks = sum(pairs.map((p) => p.a[WEEKS]));
const loveFlip = relabelled.filter(
	(p) => (p.b[TYPE] === 0) !== (p.a[TYPE] === 0)
).length;
const biggestRelabelled = [...relabelled]
	.sort((x, y) => y.a[WEEKS] - x.a[WEEKS] || x.a[DATE] - y.a[DATE])
	.slice(0, 25)
	.map((p) => ({ ...song(p.a), typeBefore: p.b[TYPE] }));
// labels in this round: draft -> after
const draftPairs = mDA.oldToNew
	.map((j, i) => (j >= 0 ? { d: draft[i], a: after[j] } : null))
	.filter(Boolean);
const relabelledThisRound = draftPairs
	.filter((p) => p.d[TYPE] !== p.a[TYPE])
	.map((p) => ({
		...song(p.a),
		typeBefore: p.d[TYPE]
	}));

// ---------- dates ----------
const WEEK = 7 / 365.25;
const moves = pairs.map((p) => ({
	...song(p.a),
	oldDate: p.b[DATE],
	oldMonth: monthOf(p.b[DATE]),
	delta: p.a[DATE] - p.b[DATE]
}));
const BINS = [
	{ label: "Under a week", test: (d) => Math.abs(d) < 0.015 },
	{
		label: "1–4 weeks",
		test: (d) => Math.abs(d) >= 0.015 && Math.abs(d) < 5 * WEEK
	},
	{
		label: "1–3 months",
		test: (d) => Math.abs(d) >= 5 * WEEK && Math.abs(d) < 0.25
	},
	{
		label: "3–12 months",
		test: (d) => Math.abs(d) >= 0.25 && Math.abs(d) <= 1
	},
	{ label: "1–10 years", test: (d) => Math.abs(d) > 1 && Math.abs(d) <= 10 },
	{ label: "Over 10 years", test: (d) => Math.abs(d) > 10 }
];
const moveBins = BINS.map((b) => {
	const ms = moves.filter((m) => b.test(m.delta));
	return {
		label: b.label,
		songs: ms.length,
		earlier: ms.filter((m) => m.delta < 0).length,
		later: ms.filter((m) => m.delta > 0).length
	};
});
const redated = moves.filter((m) => Math.abs(m.delta) >= 0.015);
const bigMoves = moves
	.filter((m) => Math.abs(m.delta) > 1)
	.sort((x, y) => x.delta - y.delta)
	.map((m) => ({
		title: m.title,
		performers: m.performers,
		oldMonth: m.oldMonth,
		newMonth: m.month,
		years: round(m.delta, 1),
		weeks: m.weeks,
		type: m.type,
		oldPeriod: PERIODS[periodIndexOld(m.oldDate)]?.label ?? "(left out)",
		newPeriod: PERIODS[periodIndexNew(m.date)].label,
		christmas:
			/christmas|santa|jingle|sleigh|snow|holiday|reindeer|rudolph|mistletoe|feliz navidad|wonderful time of the year|underneath the tree/i.test(
				m.title
			)
	}));
const medianAbsWeeks = (() => {
	const a = moves.map((m) => Math.abs(m.delta) / WEEK).sort((x, y) => x - y);
	return round(a[Math.floor(a.length / 2)], 0);
})();
// songs whose period (decade band) changed because of their new date, judged by today's whole-year rule on both dates
const crossed = moves.filter(
	(m) => periodIndexNew(m.oldDate) !== periodIndexNew(m.date)
);
const crossedPeriod = {
	songs: crossed.length,
	weeks: sum(crossed.map((m) => m.weeks)),
	flows: Object.values(
		crossed.reduce((acc, m) => {
			const k = periodIndexNew(m.oldDate) + ">" + periodIndexNew(m.date);
			acc[k] = acc[k] || {
				from: PERIODS[periodIndexNew(m.oldDate)].label,
				to: PERIODS[periodIndexNew(m.date)].label,
				songs: 0,
				weeks: 0
			};
			acc[k].songs++;
			acc[k].weeks += m.weeks;
			return acc;
		}, {})
	).sort((a, b) => b.weeks - a.weeks)
};
// songs added since 2024 that sit at a debut far earlier than their first Top 10 week
const addedFarBack = added
	.filter((a) => a.reason === "new" && a.date < 2023.75)
	.sort((x, y) => x.date - y.date)
	.map((a) => ({
		title: a.title,
		performers: a.performers,
		newMonth: a.month,
		firstTop10Month: a.firstTop10Month,
		weeks: a.weeks,
		type: a.type
	}));

// the date-override note
const overrideRow = overridesCsv.trim().split("\n")[1];
const bl = after.find(
	(r) => r[TITLE] === "Blinding Lights" && r[PERF].startsWith("The Weeknd")
);
const blDraft = draft.find(
	(r) => r[TITLE] === "Blinding Lights" && r[PERF].startsWith("The Weeknd")
);
const blBefore = before.find(
	(r) => r[TITLE] === "Blinding Lights" && r[PERF].startsWith("The Weeknd")
);
const blindingLights = {
	weeks: bl[WEEKS],
	debut: "2019-12-14",
	placedAt: overrideRow.split(",")[2],
	newMonth: monthOf(bl[DATE]),
	beforeMonth: monthOf(blBefore[DATE]),
	draftMonth: monthOf(blDraft[DATE]),
	periodIfDebut: PERIODS[periodIndexNew(2019.95)].label,
	periodNow: PERIODS[periodIndexNew(bl[DATE])].label
};

// ---------- bands ----------
const bandsFor = (rows, periodIndex) => {
	const weeks = PERIODS.map(() =>
		Object.fromEntries(TYPES.map((t) => [t.code, 0]))
	);
	let leftOut = { songs: 0, weeks: 0 };
	rows.forEach((r) => {
		const p = periodIndex(r[DATE]);
		if (p < 0) {
			leftOut.songs++;
			leftOut.weeks += r[WEEKS];
			return;
		}
		weeks[p][r[TYPE]] += r[WEEKS];
	});
	const totals = weeks.map((w) => sum(Object.values(w)));
	const share = weeks.map((w, p) =>
		Object.fromEntries(TYPES.map((t) => [t.code, w[t.code] / totals[p]]))
	);
	// order of the love-song bands, biggest first (the piece puts non-love songs on top, then sorts the rest)
	const order = weeks.map((w) =>
		LOVE_TYPES.filter((c) => w[c] > 0).sort((a, b) => w[b] - w[a])
	);
	return { weeks, totals, share, order, leftOut };
};
const B = bandsFor(before, periodIndexOld);
const D = bandsFor(draft, periodIndexNew);
const A = bandsFor(after, periodIndexNew);
const bandSeries = TYPES.map((t) => ({
	code: t.code,
	before: PERIODS.map((_, p) => pct(B.share[p][t.code])),
	draft: PERIODS.map((_, p) => pct(D.share[p][t.code])),
	after: PERIODS.map((_, p) => pct(A.share[p][t.code]))
}));
const bandChanges = [];
TYPES.forEach((t) =>
	PERIODS.forEach((per, p) => {
		const b = pct(B.share[p][t.code]);
		const a = pct(A.share[p][t.code]);
		const d = pct(D.share[p][t.code]);
		bandChanges.push({
			type: t.code,
			period: per.label,
			before: b,
			after: a,
			change: round(a - b, 1),
			thisRound: round(a - d, 1)
		});
	})
);
bandChanges.sort((x, y) => Math.abs(y.change) - Math.abs(x.change));
const orderChanges = PERIODS.map((per, p) => ({
	period: per.label,
	before: B.order[p],
	after: A.order[p],
	changed: B.order[p].join() !== A.order[p].join()
}));
// which neighbouring bands swapped places
const swaps = [];
orderChanges.forEach((o, p) => {
	for (let x = 0; x < LOVE_TYPES.length; x++)
		for (let y = x + 1; y < LOVE_TYPES.length; y++) {
			const s = LOVE_TYPES[x];
			const u = LOVE_TYPES[y];
			const wb = B.weeks[p];
			const wa = A.weeks[p];
			if (
				Math.sign(wb[s] - wb[u]) !== Math.sign(wa[s] - wa[u]) &&
				wb[s] !== wb[u] &&
				wa[s] !== wa[u]
			) {
				const [hiB, loB] = wb[s] > wb[u] ? [s, u] : [u, s];
				swaps.push({
					period: o.period,
					wasAbove: hiB,
					nowAbove: loB,
					beforeShares: [pct(B.share[p][hiB]), pct(B.share[p][loB])],
					afterShares: [pct(A.share[p][hiB]), pct(A.share[p][loB])]
				});
			}
		}
});
const rank = (order, c) => order.indexOf(c) + 1;
const rankChanges = [];
orderChanges.forEach((o) =>
	LOVE_TYPES.forEach((c) => {
		const rb = rank(o.before, c);
		const ra = rank(o.after, c);
		if (rb !== ra)
			rankChanges.push({ period: o.period, type: c, before: rb, after: ra });
	})
);
const leftOutByOldRule = (() => {
	const lo = before.filter((r) => periodIndexOld(r[DATE]) < 0);
	const years = {};
	lo.forEach(
		(r) => (years[Math.floor(r[DATE])] = (years[Math.floor(r[DATE])] || 0) + 1)
	);
	return {
		songs: lo.length,
		weeks: sum(lo.map((r) => r[WEEKS])),
		years: Object.keys(years).map(Number),
		shareOfWeeks: pct(
			sum(lo.map((r) => r[WEEKS])) / sum(before.map((r) => r[WEEKS]))
		)
	};
})();

// love-song share on each aggregate step, as the chart labels it (whole percent, both use src/data/rounding.js)
const display = (x) => String(wholePercent(x));
const loveShare = (bands, types, p) =>
	sum(types.map((c) => bands.weeks[p][c])) / bands.totals[p];
const stepShares = (bands, steps) =>
	Object.fromEntries(
		steps.map(([k, types]) => [
			k,
			{
				types,
				byPeriod: PERIODS.map((_, p) => pct(loveShare(bands, types, p))),
				sixties: display(loveShare(bands, types, 0)),
				modern: display(loveShare(bands, types, PERIODS.length - 1)),
				sixtiesExact: round(100 * loveShare(bands, types, 0), 2),
				modernExact: round(100 * loveShare(bands, types, PERIODS.length - 1), 2)
			}
		])
	);
const sharesBefore = stepShares(B, AGG_STEPS_BEFORE);
const sharesAfter = stepShares(A, AGG_STEPS_AFTER);
const totalLove = {
	before: PERIODS.map((_, p) => pct(loveShare(B, LOVE_TYPES, p))),
	draft: PERIODS.map((_, p) => pct(loveShare(D, LOVE_TYPES, p))),
	after: PERIODS.map((_, p) => pct(loveShare(A, LOVE_TYPES, p)))
};

// ---------- claims the prose makes about the data ----------
const sh = (bands, c, p) => bands.weeks[p][c] / bands.totals[p];
const periodsWhere = (bands, f) =>
	PERIODS.filter((_, p) => f(p)).map((x) => x.label);
const topPerformers = (rows, type, n = 4) => {
	const c = {};
	rows
		.filter((r) => r[TYPE] === type)
		.forEach((r) => performers(r).forEach((p) => (c[p] = (c[p] || 0) + 1)));
	return Object.entries(c)
		.sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
		.slice(0, n)
		.map(([name, songs]) => ({ name, songs }));
};
const claimFor = (bands, rows) => ({
	heartacheAboveSerenade: periodsWhere(
		bands,
		(p) => sh(bands, T.heartache, p) > sh(bands, T.serenade, p)
	),
	serenadeLowest:
		PERIODS[
			PERIODS.map((_, p) => sh(bands, T.serenade, p)).reduce(
				(m, v, i, a) => (v < a[m] ? i : m),
				0
			)
		].label,
	pursuitAboveSerenade: periodsWhere(
		bands,
		(p) => sh(bands, T.pursuit, p) > sh(bands, T.serenade, p)
	),
	serenadeAboveHeartache: periodsWhere(
		bands,
		(p) => sh(bands, T.serenade, p) > sh(bands, T.heartache, p)
	),
	biggestLoveType2000s: bands.order[4][0],
	sexualConfidenceRankByPeriod: PERIODS.map((_, p) =>
		rank(bands.order[p], T.sexualConfidence)
	),
	selfLeastPopular: periodsWhere(
		bands,
		(p) => bands.order[p].at(-1) === T.loveSongForTheSelf
	),
	selfRank2020s: rank(bands.order[6], T.loveSongForTheSelf),
	topHeartache: topPerformers(rows, T.heartache),
	topSexualConfidence: topPerformers(rows, T.sexualConfidence),
	allLove1960s: pct(loveShare(bands, LOVE_TYPES, 0)),
	allLove2020s: pct(loveShare(bands, LOVE_TYPES, 6))
});
const claims = { before: claimFor(B, before), after: claimFor(A, after) };

// ---------- figures in the prose ----------
// Each figure's surrounding words in the current text locate the old value in the 2024 text and the December 20 draft.
const flat = (o, p = "", out = {}) => {
	if (typeof o === "string") out[p] = o;
	else if (Array.isArray(o)) o.forEach((v, i) => flat(v, `${p}[${i}]`, out));
	else if (o && typeof o === "object")
		Object.entries(o).forEach(([k, v]) => flat(v, p ? `${p}.${k}` : k, out));
	return out;
};
// Without tags, and in today's punctuation style: a straight quote made curly is not a change to re-read.
const strip = (s) =>
	typeset(
		s
			.replace(/<[^>]+>/g, "")
			.replace(/&nbsp;/g, " ")
			.replace(/\s+/g, " ")
			.trim()
	);
const flatBefore = flat(copyBefore);
const flatDraft = flat(copyDraft);
const flatMarked = flat(copyMarked);
const flatAfter = flat(copyAfter);
const oldPathFor = (p) => {
	const m = p.match(/^stepText\.(\w+)\.(copy|figCaption)$/);
	if (!m) return p;
	const old = Object.entries(RENAMED_STEPS).find(([, n]) => n === m[1]);
	return old ? `stepText.${old[0]}.${m[2]}` : p;
};
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const findOld = (text, pre, post, value) => {
	if (text == null) return null;
	for (const n of [40, 25, 15, 8]) {
		const re = new RegExp(
			esc(pre.slice(-n)) + "(.{1,60}?)" + esc(post.slice(0, n))
		);
		const m = text.match(re);
		if (m) return m[1];
	}
	// the sentence around a number was reworded: take the number that follows the same words
	if (/^[\d,.]+%?$/.test(value)) {
		const m = text.match(
			new RegExp(esc(pre.slice(-12)) + "(\\d(?:[\\d,.]*\\d)?%?)")
		);
		if (m) return m[1];
	}
	return null;
};
const figureUses = [];
Object.entries(flatMarked).forEach(([p, s]) => {
	const re = /\u2063(\w+)\u2063/g;
	let m;
	while ((m = re.exec(s))) {
		const k = m[1];
		const pre = s
			.slice(0, m.index)
			.replace(/\u2063(\w+)\u2063/g, (_, kk) => figures[kk]);
		const post = s
			.slice(m.index + m[0].length)
			.replace(/\u2063(\w+)\u2063/g, (_, kk) => figures[kk]);
		figureUses.push({
			key: k,
			where: p,
			before: findOld(flatBefore[oldPathFor(p)], pre, post, figures[k]),
			draft: findOld(flatDraft[p], pre, post, figures[k]),
			after: figures[k]
		});
	}
});
const figureRows = Object.keys(figures).map((k) => {
	const uses = figureUses.filter((u) => u.key === k);
	const uniq = (a) => [...new Set(a.filter((x) => x != null))];
	return {
		key: k,
		after: figures[k],
		before: uniq(uses.map((u) => u.before)),
		draft: uniq(uses.map((u) => u.draft)),
		places: uses.map((u) => u.where),
		changed:
			uniq(uses.map((u) => u.before)).some((v) => v !== figures[k]) ||
			uses.some((u) => u.before == null)
	};
});

// figures recomputed here from the data, to check copy-figures.json
const recomputed = {
	songs: after.length,
	serenadeSongs: after.filter((r) => r[TYPE] === T.serenade).length,
	countsByType: Object.fromEntries(
		TYPES.map((t) => [t.code, after.filter((r) => r[TYPE] === t.code).length])
	),
	serenadeShare1960s: display(sh(A, T.serenade, 0)),
	serenadeShare2010s: display(sh(A, T.serenade, 5)),
	serenadeShare2020s: display(sh(A, T.serenade, 6)),
	withHeartacheShare1960s: display(
		loveShare(A, upTo("serenade", "heartache"), 0)
	),
	withHeartacheShare2020s: display(
		loveShare(A, upTo("serenade", "heartache"), 6)
	),
	withLoveSongForTheSelfShare1960s:
		sharesAfter.loveSongForTheSelfInContext.sixties,
	withLoveSongForTheSelfShare2020s:
		sharesAfter.loveSongForTheSelfInContext.modern,
	serenadeDropPercent: round(
		100 * (1 - sh(A, T.serenade, 6) / sh(A, T.serenade, 0)),
		0
	),
	blindingLightsWeeks: bl[WEEKS]
};
const figureChecks = [
	["songs", String(recomputed.songs.toLocaleString("en-US")), figures.songs],
	[
		"serenadeSongs",
		String(roundTo(recomputed.serenadeSongs, 10)),
		figures.serenadeSongs,
		`${recomputed.serenadeSongs}, which the text rounds to the nearest ten`
	],
	[
		"serenadeShare1960s",
		recomputed.serenadeShare1960s + "%",
		figures.serenadeShare1960s
	],
	[
		"serenadeShare2010s",
		recomputed.serenadeShare2010s + "%",
		figures.serenadeShare2010s
	],
	[
		"serenadeShare2020s",
		recomputed.serenadeShare2020s + "%",
		figures.serenadeShare2020s
	],
	[
		"withHeartacheShare1960s",
		recomputed.withHeartacheShare1960s + "%",
		figures.withHeartacheShare1960s
	],
	[
		"withHeartacheShare2020s",
		recomputed.withHeartacheShare2020s + "%",
		figures.withHeartacheShare2020s
	],
	[
		"withLoveSongForTheSelfShare1960s",
		recomputed.withLoveSongForTheSelfShare1960s + "%",
		figures.withLoveSongForTheSelfShare1960s
	],
	[
		"withLoveSongForTheSelfShare2020s",
		recomputed.withLoveSongForTheSelfShare2020s + "%",
		figures.withLoveSongForTheSelfShare2020s
	],
	[
		"blindingLightsWeeks",
		String(recomputed.blindingLightsWeeks),
		figures.blindingLightsWeeks
	]
].map(([key, computed, inFile, note]) => ({
	key,
	computed,
	inFile,
	agrees: computed === inFile,
	note: note || null
}));

// Does the percentage in the text match the one the chart prints on the same step?
const textVsChart = [
	[
		"anAggSnakeChartMakesBoomerBobSeemRight",
		"serenadeShare1960s",
		"serenadeShare2020s"
	],
	[
		"heartacheDoNotTipTheScales",
		"withHeartacheShare1960s",
		"withHeartacheShare2020s"
	],
	[
		"loveSongForTheSelfInContext",
		"withLoveSongForTheSelfShare1960s",
		"withLoveSongForTheSelfShare2020s"
	]
]
	.flatMap(([step, k60, k20]) => [
		{
			step,
			key: k60,
			period: PERIODS[0].label,
			text: figures[k60],
			chart: sharesAfter[step].sixties + "%",
			exact: sharesAfter[step].sixtiesExact
		},
		{
			step,
			key: k20,
			period: PERIODS.at(-1).label,
			text: figures[k20],
			chart: sharesAfter[step].modern + "%",
			exact: sharesAfter[step].modernExact
		}
	])
	.map((x) => ({
		...x,
		agrees: x.text === x.chart,
		stepNumber: ORDER_AFTER.indexOf(x.step) + 1
	}));

// ---------- text: word-level diff ----------
const diffWords = (a, b) => {
	const x = a ? a.split(/(\s+)/).filter((t) => t !== "") : [];
	const y = b ? b.split(/(\s+)/).filter((t) => t !== "") : [];
	const n = x.length;
	const m = y.length;
	const L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
	for (let i = n - 1; i >= 0; i--)
		for (let j = m - 1; j >= 0; j--)
			L[i][j] =
				x[i] === y[j]
					? L[i + 1][j + 1] + 1
					: Math.max(L[i + 1][j], L[i][j + 1]);
	const out = [];
	const push = (op, t) =>
		out.length && out.at(-1)[0] === op
			? (out.at(-1)[1] += t)
			: out.push([op, t]);
	let i = 0;
	let j = 0;
	while (i < n && j < m) {
		if (x[i] === y[j]) {
			push("=", x[i]);
			i++;
			j++;
		} else if (L[i + 1][j] >= L[i][j + 1]) push("-", x[i++]);
		else push("+", y[j++]);
	}
	while (i < n) push("-", x[i++]);
	while (j < m) push("+", y[j++]);
	// whitespace-only runs between changes read better as part of the change
	return out;
};
const when = (b, d, a) => (b === d ? "round" : d === a ? "draft" : "both");

// ---------- annotations (example songs labelled on the chart) ----------
const HELPER_STEPS = {
	SERENADE_HIGHLIGHTS_FROM_INTRO: ["highlightSerenadesWithinCluster"],
	NON_SERENADE_HIGHLIGHTS_FROM_INTRO: [
		"allTheBillboardHitsInAMonoChromeCluster"
	],
	SERENADE_HIGHLIGHTS_FOR_TIMELINE_SPREAD: ["serenadesAreIndeedDying"],
	MORE_EXPANSIVE_VIEW: ["butWeWillTakeAMoreExpansiveView"],
	DEFINING_SERENADES: ["definingSerenades"],
	COLOR_IN_HEARTACHE: ["colorInHeartache"]
};
const parseAnnotations = (stepsSrc, helperSrc) => {
	const out = [];
	const scan = (src, ownerRe, ownerOf) => {
		let owner = null;
		const lines = src.split("\n");
		const text = lines.map((l) => (l.trim().startsWith("//") ? "" : l));
		text.forEach((l, i) => {
			const m = l.match(ownerRe);
			if (m) owner = m[1];
			const chunk = text.slice(i, i + 3).join(" ");
			const a =
				l.match(/song:\s*"([^"]+)"/) &&
				chunk.match(/song:\s*"([^"]+)",\s*year:\s*(\d{4})/);
			if (a && owner)
				ownerOf(owner).forEach((step) =>
					out.push({ step, song: a[1], year: +a[2] })
				);
		});
	};
	const stepsBody = stepsSrc.slice(stepsSrc.indexOf("const stepsWithoutText"));
	scan(stepsBody, /^\t(\w+): \{/, (o) => [o]);
	scan(helperSrc, /^const ([A-Z_]+) = \[/, (o) => HELPER_STEPS[o] || []);
	return out;
};
const resolve = (rows, a) => {
	const r = rows.find(
		(x) => x[TITLE] === a.song && Math.floor(x[DATE]) === a.year
	);
	return r
		? {
				found: true,
				type: r[TYPE],
				weeks: r[WEEKS],
				performers: performerText(r)
			}
		: { found: false };
};
const annBefore = parseAnnotations(stepsSrcBefore, helperBefore).map((a) => ({
	...a,
	step: RENAMED_STEPS[a.step] || a.step,
	...resolve(before, a)
}));
const annDraft = parseAnnotations(stepsSrcDraft, helperDraft).map((a) => ({
	...a,
	...resolve(draft, a)
}));
const annAfter = parseAnnotations(stepsSrcAfter, helperAfter).map((a) => ({
	...a,
	...resolve(after, a)
}));
const annKey = (a) => a.step + "~" + a.song;
const annotationChanges = [];
const allAnnKeys = [...new Set([...annBefore, ...annAfter].map(annKey))];
allAnnKeys.forEach((k) => {
	const b = annBefore.find((a) => annKey(a) === k);
	const a = annAfter.find((x) => annKey(x) === k);
	const d = annDraft.find((x) => annKey(x) === k);
	const changes = [];
	if (!b) changes.push("added");
	else if (!a) changes.push("removed");
	else {
		if (b.year !== a.year) changes.push("year");
		if (b.found && a.found && b.type !== a.type) changes.push("type");
		if (b.found && a.found && b.weeks !== a.weeks) changes.push("weeks");
		if (b.found !== a.found) changes.push(a.found ? "nowShown" : "notShown");
	}
	if (a && !a.found) changes.push("missing");
	if (changes.length)
		annotationChanges.push({
			step: (a || b).step,
			song: (a || b).song,
			before: b
				? { year: b.year, found: b.found, type: b.type, weeks: b.weeks }
				: null,
			draftYear: d ? d.year : null,
			after: a
				? { year: a.year, found: a.found, type: a.type, weeks: a.weeks }
				: null,
			changes
		});
});
const annotationsAllResolve = annAfter.every((a) => a.found);

// ---------- what to re-read ----------
const stepCards = ORDER_AFTER.filter((k) => k !== "footer").map((k, idx) => {
	const oldKey =
		Object.entries(RENAMED_STEPS).find(([, n]) => n === k)?.[0] || k;
	const parts = ["copy", "figCaption"].map((f) => {
		const b = strip(copyBefore.stepText?.[oldKey]?.[f] ?? "");
		const d = strip(copyDraft.stepText?.[k]?.[f] ?? "");
		const a = strip(copyAfter.stepText?.[k]?.[f] ?? "");
		return {
			field: f,
			changed: a !== b,
			when: a !== b ? when(b, d, a) : null,
			before: b,
			after: a,
			diff: a !== b ? diffWords(b, a) : null
		};
	});
	const sb = sharesBefore[oldKey];
	const sa = sharesAfter[k];
	const chart =
		sa && sb
			? {
					sixtiesBefore: sb.sixties,
					sixtiesAfter: sa.sixties,
					modernBefore: sb.modern,
					modernAfter: sa.modern,
					byPeriodBefore: sb.byPeriod,
					byPeriodAfter: sa.byPeriod,
					typesBefore: sb.types,
					typesAfter: sa.types,
					changed: sb.sixties !== sa.sixties || sb.modern !== sa.modern
				}
			: null;
	const anns = annotationChanges.filter((a) => a.step === k);
	const positionBefore = ORDER_BEFORE.indexOf(oldKey);
	const moved =
		positionBefore !== -1 &&
		ORDER_BEFORE.filter((s) => s !== "footer").indexOf(oldKey) !== idx;
	const textChanged = parts[0].changed;
	const captionChanged = parts[1].changed;
	const tier = textChanged
		? 1
		: chart?.changed || anns.length || moved
			? 2
			: captionChanged
				? 3
				: 0;
	return {
		key: k,
		oldKey: oldKey !== k ? oldKey : null,
		number: idx + 1,
		numberBefore:
			positionBefore >= 0
				? ORDER_BEFORE.filter((s) => s !== "footer").indexOf(oldKey) + 1
				: null,
		moved,
		tier,
		text: parts[0],
		caption: parts[1],
		chart,
		annotations: anns
	};
});
// methods: pair each current section with the 2024 section whose title shares the most words
// (one block per paragraph, and per numbered step of a list)
const sectionText = (s) =>
	s.paragraphs
		.filter((p) => !/\.png$/.test(p))
		.flatMap((p) =>
			p.startsWith("<ol>")
				? p
						.split("<li>")
						.slice(1)
						.map((li, i) => `${i + 1}. ${li}`)
				: [p]
		)
		.map(strip)
		.join("\n\n");
const methods = copyAfter.dataMethods.map((s, i) => {
	const tt = tokens(s.title);
	const scored = copyBefore.dataMethods.map((o, j) => ({
		j,
		score:
			[...tokens(o.title)].filter((w) => tt.has(w)).length /
			Math.max(tt.size, 1)
	}));
	scored.sort((x, y) => y.score - x.score);
	const old =
		scored[0].score >= 0.5 ? copyBefore.dataMethods[scored[0].j] : null;
	const dr = copyDraft.dataMethods[i];
	const b = old ? strip(old.title) + "\n\n" + sectionText(old) : "";
	const d = dr ? strip(dr.title) + "\n\n" + sectionText(dr) : "";
	const a = strip(s.title) + "\n\n" + sectionText(s);
	return {
		title: strip(s.title),
		titleBefore: old ? strip(old.title) : null,
		changed: a !== b,
		when: a !== b ? when(b, d, a) : null,
		diff: a !== b ? diffWords(b, a) : null,
		wordsBefore: b.split(/\s+/).length,
		wordsAfter: a.split(/\s+/).length
	};
});
const droppedMethods = copyBefore.dataMethods
	.filter(
		(o) =>
			!copyAfter.dataMethods.some(
				(s) =>
					[...tokens(o.title)].filter((w) => tokens(s.title).has(w)).length /
						Math.max(tokens(s.title).size, 1) >=
					0.5
			)
	)
	.map((o) => strip(o.title));
const OTHER_PATHS = Object.keys(flatAfter).filter(
	(p) => !p.startsWith("stepText") && !p.startsWith("dataMethods")
);
const otherText = OTHER_PATHS.map((p) => {
	const b = strip(flatBefore[p] ?? "");
	const d = strip(flatDraft[p] ?? "");
	const a = strip(flatAfter[p]);
	return {
		where: p,
		changed: a !== b,
		when: a !== b ? when(b, d, a) : null,
		diff: a !== b ? diffWords(b, a) : null
	};
}).filter((x) => x.changed);

// ---------- headline ----------
const headline = {
	songsBefore: before.length,
	songsAfter: after.length,
	added: added.length,
	addedNew: added.filter((a) => a.reason === "new").length,
	addedMissing: added.filter((a) => a.reason === "missing2024").length,
	addedSplit: added.filter((a) => a.reason === "split").length,
	mergedRows: sum(merged.map((m) => m.from.length - 1)),
	mergedGroups: merged.length,
	removed: removed.length,
	renamed: renamed.length,
	artistNamesSongs: artistNames.songs,
	redated: redated.length,
	redatedOverAYear: bigMoves.length,
	relabelled: relabelled.length,
	relabelledPct: pct(relabelled.length / pairs.length),
	relabelledWeeksPct: pct(relabelledWeeks / pairsWeeks),
	loveFlip,
	compared: pairs.length,
	weeksChanged: pairs.filter((p) => p.a[WEEKS] !== p.b[WEEKS]).length,
	weeksBefore: sum(before.map((r) => r[WEEKS])),
	weeksAfter: sum(after.map((r) => r[WEEKS])),
	medianMoveWeeks: medianAbsWeeks,
	stepsToReread: stepCards.filter((c) => c.tier > 0).length,
	stepsTextChanged: stepCards.filter((c) => c.tier === 1).length,
	stepsTotal: stepCards.length,
	methodsChanged: methods.filter((m) => m.changed).length,
	orderChangedPeriods: orderChanges.filter((o) => o.changed).length,
	lastDateBefore: monthOf(Math.max(...before.map((r) => r[DATE]))),
	// this round alone (draft -> after)
	round: {
		songsDraft: draft.length,
		relabelled: relabelledThisRound.length,
		redated: draftPairs.filter((p) => Math.abs(p.a[DATE] - p.d[DATE]) >= 0.015)
			.length,
		weeksChanged: draftPairs.filter((p) => p.a[WEEKS] !== p.d[WEEKS]).length
	}
};

// weeks changes for unchanged-identity songs, biggest first (data extension and chart fixes)
const weeksChanges = pairs
	.filter((p) => p.a[WEEKS] !== p.b[WEEKS])
	.map((p) => ({ ...song(p.a), weeksBefore: p.b[WEEKS] }))
	.sort(
		(x, y) =>
			Math.abs(y.weeks - y.weeksBefore) - Math.abs(x.weeks - x.weeksBefore)
	);

// this round's own song-level changes (draft -> after), for the attribution notes
const roundChanges = {
	removed: mDA.oldToNew
		.map((j, i) => (j < 0 ? song(draft[i]) : null))
		.filter(Boolean),
	added: mDA.newUnmatched.map((j) => song(after[j])),
	merged: Object.values(
		mDA.oldToNew.reduce(
			(g, j, i) => (j >= 0 ? ((g[j] = g[j] || []).push(i), g) : g),
			{}
		)
	)
		.filter((is) => is.length > 1)
		.map((is) => ({
			into: song(after[mDA.oldToNew[is[0]]]),
			from: is.map((i) => song(draft[i]))
		})),
	renamed: titleRenames(mDA, draft),
	weeks: draftPairs
		.filter((p) => p.a[WEEKS] !== p.d[WEEKS])
		.map((p) => ({ ...song(p.a), weeksBefore: p.d[WEEKS] }))
};

let sourceCommit = null;
try {
	sourceCommit = execSync("git log -1 --format=%h -- src/data src/stores", {
		cwd: ROOT
	})
		.toString()
		.trim();
} catch (e) {
	/* no git: fine */
}

const report = {
	meta: {
		before: {
			label: "the November 2024 release on pudding.cool",
			commit: "23e340e",
			date: "2024-11-12",
			dataThrough: "September 2023",
			// How the baseline was established (by hand, on the date given): the song data embedded in the JavaScript that
			// https://pudding.cool/2024/11/love-songs/ serves was extracted and compared with each version in git history.
			// It equals the 2024 release's data file row for row, and every string of that release's copy.json appears in it.
			checkedOn: "2026-12-22",
			liveUrl: "https://pudding.cool/2024/11/love-songs/"
		},
		draft: {
			label: "the December 20, 2026 draft",
			commit: "5e02bbe",
			date: "2026-12-21"
		},
		after: { label: "the piece today", sourceCommit },
		types: TYPES.map(({ code, name, color, css }) => ({
			code,
			name,
			color,
			css
		})),
		periods: PERIODS.map((p) => p.label)
	},
	headline,
	unchanged: {
		typesUsedBefore: [...new Set(before.map((r) => r[TYPE]))].sort(),
		typesUsedAfter: [...new Set(after.map((r) => r[TYPE]))].sort(),
		stepCountBefore: ORDER_BEFORE.length,
		stepCountAfter: ORDER_AFTER.length,
		sameStepKeys:
			ORDER_BEFORE.map((k) => RENAMED_STEPS[k] || k)
				.sort()
				.join() === [...ORDER_AFTER].sort().join()
	},
	bands: {
		series: bandSeries,
		totalLove,
		changes: bandChanges,
		orderChanges,
		swaps,
		rankChanges,
		leftOutByOldRule,
		weeksTotals: { before: B.totals, after: A.totals }
	},
	claims,
	steps: stepCards,
	methods,
	droppedMethods,
	otherText,
	dating: {
		bins: moveBins,
		bigMoves,
		addedFarBack,
		blindingLights,
		medianMoveWeeks: medianAbsWeeks,
		crossedPeriod
	},
	songs: {
		added: Object.entries(ADDED_REASONS).map(([reason, label]) => ({
			reason,
			label,
			songs: added
				.filter((a) => a.reason === reason)
				.sort((x, y) => x.date - y.date)
		})),
		merged,
		removed,
		renamed,
		artistNames,
		split,
		songsByType,
		relabelMatrix,
		biggestRelabelled,
		relabelledThisRound,
		weeksChanges: weeksChanges.slice(0, 20),
		weeksChangesCount: weeksChanges.length
	},
	roundChanges,
	figures: { rows: figureRows, checks: figureChecks, textVsChart },
	annotations: {
		changes: annotationChanges,
		allResolve: annotationsAllResolve,
		count: annAfter.length
	}
};

fs.writeFileSync(
	path.join(ROUTE, "report.json"),
	JSON.stringify(report, null, "\t") + "\n"
);
console.log(
	`report.json: ${before.length} -> ${after.length} songs; added ${added.length}, merged ${headline.mergedRows}, removed ${removed.length}, renamed ${renamed.length}, re-dated ${redated.length}, relabelled ${relabelled.length}`
);
const bad = figureChecks.filter((c) => !c.agrees);
if (bad.length) console.warn("copy-figures.json disagrees with the data:", bad);

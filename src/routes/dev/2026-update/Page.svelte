<script>
	// Review page for the 2026 update. Not linked from the piece. Every number comes from report.json,
	// written by `npm run dev-2026-update` (tasks/dev-2026-update.js).
	import r from "./report.json";
	import Diff from "./Diff.svelte";
	import BandMultiples from "./BandMultiples.svelte";
	import { fmtInt, fmtPct, fmtSigned, darken, WHEN } from "./util.js";

	const { meta, headline: h, bands, claims, dating, songs, figures } = r;
	const types = meta.types;
	const periods = meta.periods;
	const T = Object.fromEntries(types.map((t) => [t.code, t]));
	const name = (c) => T[c].name;
	const color = (c) => T[c].color;

	// ---- section 2: what to re-read ----
	const firstWords = (s, n = 9) => {
		const w = s.split(/\s+/).filter(Boolean);
		return w.slice(0, n).join(" ") + (w.length > n ? "…" : "");
	};
	const TIERS = [
		{
			tier: 1,
			title: "Story text changed",
			note: "What readers see in the text boxes. Read these first."
		},
		{
			tier: 2,
			title: "Only the picture changed",
			note: "The text is the same, but the chart’s numbers, the example songs or the step’s place in the story changed."
		},
		{
			tier: 3,
			title: "Only the screen-reader description changed",
			note: "The hidden description of the chart (figure caption) that screen readers read aloud."
		}
	];
	const stepsByTier = (t) => r.steps.filter((s) => s.tier === t);
	const annText = (a) => {
		const bits = [];
		if (a.changes.includes("added"))
			bits.push(`new example song (labelled at ${a.after.year})`);
		if (a.changes.includes("removed"))
			bits.push(`example song removed (was labelled at ${a.before.year})`);
		if (a.changes.includes("year"))
			bits.push(`now looked up at ${a.after.year}, was ${a.before.year}`);
		if (a.changes.includes("type"))
			bits.push(
				`its type is now ${name(a.after.type)}, was ${name(a.before.type)}`
			);
		if (a.changes.includes("weeks"))
			bits.push(
				`weeks in the Top 10 on hover: ${a.before.weeks} → ${a.after.weeks}`
			);
		if (a.changes.includes("missing")) bits.push("NOT FOUND in today’s data");
		return bits.join("; ");
	};
	const typeList = (codes) =>
		codes.length === 7
			? "all seven love-song types"
			: codes.map(name).join(", ");

	// ---- claims the text makes, checked ----
	const ca = claims.after;
	const cb = claims.before;
	const tops = (list, n) =>
		list
			.slice(0, n)
			.map((p) => `${p.name} (${p.songs})`)
			.join(", ");
	const claimRows = [
		{
			where: "Heartache step",
			text: "“Heartache takes up more Top 10 spots than Serenades in every decade.”",
			holds: ca.heartacheAboveSerenade.length === periods.length,
			evidence: `Heartache is bigger in ${ca.heartacheAboveSerenade.length} of ${periods.length} periods (2024 data: ${cb.heartacheAboveSerenade.length}).`
		},
		{
			where: "First band chart",
			text: "“In the 2010s, it dips as low as …” — Serenades",
			holds: ca.serenadeLowest === "2010s",
			evidence: `Serenades’ smallest share is in the ${ca.serenadeLowest} (2024 data: ${cb.serenadeLowest}).`
		},
		{
			where: "Pursuit step",
			text: "“Pursuit edges above Serenades in the 2010s.”",
			holds: ca.pursuitAboveSerenade.includes("2010s"),
			evidence: `Pursuit is above Serenades in: ${ca.pursuitAboveSerenade.join(", ") || "no period"}.`
		},
		{
			where: "Sexual Confidence step",
			text: "“eclipsing every other type of love song in the 2000s”",
			holds: ca.biggestLoveType2000s === 6,
			evidence: `Biggest love-song type of the 2000s: ${name(ca.biggestLoveType2000s)} (2024 data: ${name(cb.biggestLoveType2000s)}).`
		},
		{
			where: "Sexual Confidence caption",
			text: "“one of the least popular … in the 1960s, grows to become the most popular one in the 2000s, and shrinks again in the 2020s”",
			holds:
				ca.sexualConfidenceRankByPeriod[0] >= 5 &&
				ca.sexualConfidenceRankByPeriod[4] === 1 &&
				ca.sexualConfidenceRankByPeriod[6] > 1,
			evidence: `Its rank among the seven love-song types, period by period: ${ca.sexualConfidenceRankByPeriod.join(", ")}.`
		},
		{
			where: "Heartache intro",
			text: "“Taylor Swift and Mariah Carey … top the Heartache category”",
			holds:
				ca.topHeartache[0].name === "Taylor Swift" &&
				// among the top three, ties included
				ca.topHeartache.some(
					(p) =>
						p.name === "Mariah Carey" && p.songs >= ca.topHeartache[2].songs
				),
			evidence: `Most Heartache songs: ${tops(ca.topHeartache, 4)}.`
		},
		{
			where: "Sexual Confidence intro",
			text: "“artists like Nicki Minaj and Drake, who top this category”",
			holds: ["Nicki Minaj", "Drake"].every((n) =>
				ca.topSexualConfidence.slice(0, 3).some((p) => p.name === n)
			),
			evidence: `Most Sexual Confidence songs: ${tops(ca.topSexualConfidence, 4)}.`
		},
		{
			where: "Love Song for the Self caption",
			text: "“Love Song for the Self is the least popular category in almost every decade”",
			holds: ca.selfLeastPopular.length >= periods.length - 1,
			evidence: `Smallest love-song band in ${ca.selfLeastPopular.length} of ${periods.length} periods${ca.selfLeastPopular.length === periods.length ? ": “every decade” would now be exact" : ""}.`
		},
		{
			where: "Conclusion",
			text: "“it’s more popular than in Boomer Bob’s day”",
			holds: ca.allLove2020s > ca.allLove1960s,
			evidence: `All love songs: ${fmtPct(ca.allLove1960s)} of Top 10 weeks in 1958–69, ${fmtPct(ca.allLove2020s)} in the 2020s (2024: ${fmtPct(cb.allLove1960s)} → ${fmtPct(cb.allLove2020s)}).`
		}
	];

	// ---- section 3: bands ----
	const topChanges = bands.changes.slice(0, 12);
	const highlight = bands.changes
		.slice(0, 6)
		.map((c) => ({ type: c.type, period: c.period }));
	const loveSeries = [
		{
			code: "love",
			before: bands.totalLove.before,
			after: bands.totalLove.after
		}
	];
	const loveType = [
		{
			code: "love",
			name: "All seven love-song types together",
			color: "#b9b9b9"
		}
	];
	const heartacheOver = ca.heartacheAboveSerenade.length;
	const big = bands.changes[0];
	const maxRound = bands.changes.reduce(
		(m, c) => (Math.abs(c.thisRound) > Math.abs(m.thisRound) ? c : m),
		bands.changes[0]
	);

	// ---- section 4: dating ----
	const binMax = Math.max(...dating.bins.map((b) => b.songs));
	const bl = dating.blindingLights;
	const xmasMoves = dating.bigMoves.filter((m) => m.christmas);
	const xmasPeriods = [...new Set(xmasMoves.map((m) => m.newPeriod))];
	const yearChanges = r.annotations.changes.filter(
		(a) => a.draftYear && a.after && a.draftYear !== a.after.year
	);
	const figureChangesThisRound = figures.rows.filter(
		(f) => f.draft.length && f.draft.some((d) => d !== f.after)
	);

	// ---- section 5: songs ----
	const added = Object.fromEntries(songs.added.map((g) => [g.reason, g]));
	const mMax = Math.max(
		...songs.relabelMatrix.flatMap((row, i) => row.filter((_, j) => j !== i))
	);
	const typeCounts = [
		...songs.songsByType,
		{ before: h.songsBefore, after: h.songsAfter }
	];
	const fmtSignedInt = (n) =>
		`${n > 0 ? "+" : n < 0 ? "−" : ""}${fmtInt(Math.abs(n))}`;
	const cellColor = (v, i, j) => {
		if (i === j) return "transparent";
		const a = v / mMax;
		return `rgba(60, 60, 60, ${0.06 + 0.8 * a})`;
	};

	// ---- section 6: figures ----
	const FIGURE_LABELS = {
		songs: "Number of songs (methods)",
		songsRounded: "Songs, rounded to the hundred",
		songsRoundedWords: "Songs, rounded, in words (screen-reader caption)",
		songsThousandsWords: "Songs, in thousands, in words (caption)",
		loveSongTypesWords: "Number of love-song types",
		firstYear: "First year",
		lastYear: "Last year (timeline captions)",
		firstChartMonth: "First chart month (methods)",
		lastChartMonth: "Last chart month",
		lastChartDate: "Last chart date (methods)",
		lastWeeksFromSecondScrape: "Weeks taken from the second scrape",
		blindingLightsWeeks: "Blinding Lights’ weeks in the Top 10",
		labelAccuracySongs: "Songs used to check the labels",
		labelAccuracySameCategory: "Model agrees on the type",
		labelAccuracyLoveOrNot: "Model agrees on love song or not",
		serenadeSongsWords: "Serenades, in words (captions)",
		heartacheSongsWords: "Heartache songs, in words (caption)",
		itsComplicatedSongsWords: "It’s Complicated songs, in words (caption)",
		pursuitSongsWords: "Pursuit songs, in words (caption)",
		goodRiddanceSongsWords: "Good Riddance songs, in words (caption)",
		sexualConfidenceSongsWords: "Sexual Confidence songs, in words (caption)",
		loveSongForTheSelfSongsWords:
			"Love Song for the Self songs, in words (caption)",
		serenadeSongs: "Number of Serenades (step 5)",
		serenadeShare1960s: "Serenades’ share, 1958–69 (step 7)",
		serenadeShare2010s: "Serenades’ share, 2010s (step 7)",
		serenadeShare2020s: "Serenades’ share, 2020s (step 7)",
		withHeartacheShare1960s: "Serenade + Heartache share, 1958–69 (step 13)",
		withHeartacheShare2020s: "Serenade + Heartache share, 2020s (step 13)",
		withLoveSongForTheSelfShare1960s:
			"Six types (all but Sexual Confidence), 1958–69 (step 21)",
		withLoveSongForTheSelfShare2020s:
			"Six types (all but Sexual Confidence), 2020s (step 21)"
	};
	const check = Object.fromEntries(figures.checks.map((c) => [c.key, c]));
	const mismatches = figures.textVsChart.filter((x) => !x.agrees);
	const mismatchText = (x) =>
		`the text says ${x.text} for the ${x.period}, but the chart prints ${x.chart} (the exact share is ${x.exact}%)`;
</script>

<svelte:head>
	<title>2026 update: what changed in “Is the Love Song Dying?”</title>
	<meta name="robots" content="noindex" />
	<link rel="icon" href="data:," />
</svelte:head>

<article>
	<header>
		<p class="kicker">Internal review page · not linked from the piece</p>
		<h1>What changed in “Is the Love Song Dying?”</h1>
		<p class="dek">
			For David and Michelle, before you re-review the piece. Everything below
			compares the piece as it is now with the version readers see today. For
			every step side by side with screenshots, see the
			<a href="walkthrough/">walk-through</a>.
		</p>
		<div class="baseline">
			<strong>Compared with:</strong>
			{meta.before.label}, last changed <strong>{meta.before.date}</strong>
			(commit {meta.before.commit}), with data through {meta.before
				.dataThrough}. On {meta.before.checkedOn} the song data inside
			<a href={meta.before.liveUrl}>pudding.cool’s page</a> matched that release
			song for song, and all of its text matched too. None of the 2026 work has been
			published there yet, including the December 20 draft.
		</div>
	</header>

	<nav aria-label="Sections">
		<a href="#summary">Summary</a><a href="#reread">What to re-read</a><a
			href="#bands">Band chart</a
		><a href="#dating">Dating rule</a><a href="#songs">Songs</a><a
			href="#figures">Figures in the text</a
		><a href="#unchanged">What did not change</a><a href="#loose-ends"
			>Loose ends</a
		>
	</nav>

	<!-- 1 -->
	<section id="summary">
		<h2>1. Summary</h2>
		<div class="tiles">
			<div class="tile">
				<div class="tl">Songs</div>
				<div class="tv">{fmtInt(h.songsBefore)} → {fmtInt(h.songsAfter)}</div>
			</div>
			<div class="tile">
				<div class="tl">Songs added</div>
				<div class="tv">{fmtInt(h.added)}</div>
			</div>
			<div class="tile">
				<div class="tl">Duplicates merged</div>
				<div class="tv">{fmtInt(h.mergedRows)}</div>
			</div>
			<div class="tile">
				<div class="tl">Songs re-dated</div>
				<div class="tv">{fmtInt(h.redated)}</div>
			</div>
			<div class="tile">
				<div class="tl">Labels changed</div>
				<div class="tv">{fmtInt(h.relabelled)}</div>
			</div>
			<div class="tile">
				<div class="tl">Steps to re-read</div>
				<div class="tv">{h.stepsToReread} of {h.stepsTotal}</div>
			</div>
		</div>
		<p>
			The piece now runs to {figures.rows.find(
				(f) => f.key === "lastChartMonth"
			).after} instead of {meta.before.dataThrough}: {fmtInt(h.addedNew)} songs reached
			the Top 10 since then, and {fmtInt(h.mergedRows)} songs that the 2024 data
			counted twice (once per billing) are now one song each. Every song was relabelled
			with a newer AI model; {fmtInt(h.relabelled)} of the {fmtInt(h.compared)} songs
			in both versions ({h.relabelledPct}%) got a different type, and for {fmtInt(
				h.loveFlip
			)} of them the change was between love song and not. Each song now sits at
			the first week it appeared anywhere on the Hot 100 (its <em>debut</em>),
			not its first week in the Top 10, so {fmtInt(h.redated)} songs moved earlier,
			most by a few weeks.
		</p>
		<p>
			The conclusion holds: all love songs took {fmtPct(ca.allLove1960s)} of Top
			10 weeks in 1958–69 and {fmtPct(ca.allLove2020s)} in the 2020s (2024 release:
			{fmtPct(cb.allLove1960s)} and {fmtPct(cb.allLove2020s)}). But the chart’s
			bands changed order in {h.orderChangedPeriods} of 7 periods, Heartache now
			outranks Serenade in {heartacheOver} of 7, and {h.stepsTextChanged} steps have
			new wording.
		</p>
		<div class="rounds">
			<div>
				<h3>Changed December 20 <span class="tag draft">Dec 20</span></h3>
				<ul>
					<li>
						Every song relabelled from scratch (Claude Sonnet 5.5; the 2024
						labels came from GPT-4o and by hand).
					</li>
					<li>
						Data extended to the chart of {figures.rows.find(
							(f) => f.key === "lastChartDate"
						).after}, from a cleaned weekly chart table.
					</li>
					<li>
						A bug fixed in how the bands were added up: the 2024 release left
						every song from {bands.leftOutByOldRule.years.join(", ")} out of the
						bands ({fmtInt(bands.leftOutByOldRule.songs)} songs, {bands
							.leftOutByOldRule.shareOfWeeks}% of all Top 10 weeks).
					</li>
					<li>
						Love Song for the Self is now revealed before Sexual Confidence,
						which becomes the last type.
					</li>
					<li>
						Text rewritten where the numbers changed; the methods updated; new
						example songs and audio for It’s Complicated.
					</li>
				</ul>
			</div>
			<div>
				<h3>Changed December 21–22 <span class="tag round">Dec 21–22</span></h3>
				<ul>
					<li>
						Chart fixes: a missing week (January 3, 2018) added, a week that
						never existed (December 30, 1961) removed, a wrong song name fixed,
						a blank artist filled in.
					</li>
					<li>
						Song identity: billings of one record merged (Levitating, 34+35,
						Karma), different records of one name split (Neil Sedaka’s 1975
						Breaking Up Is Hard To Do).
					</li>
					<li>
						Dating rule: each song sits at its Hot 100 debut. One exception:
						Blinding Lights.
					</li>
					<li>
						Every figure in the text now comes from the data; {fmtInt(
							h.round.weeksChanged
						)} songs’ Top 10 weeks changed; {h.round.relabelled
							? `${h.round.relabelled} labels changed`
							: "no labels changed"}. Its effect on the bands is small: no band
						moved by more than {Math.abs(maxRound.thisRound).toFixed(1)} points ({name(
							maxRound.type
						)}, {maxRound.period}).
					</li>
				</ul>
			</div>
		</div>
		<p class="defs">
			<strong>Words used on this page.</strong> <em>Top 10 weeks</em>: the weeks
			a song spent in the Billboard Top 10, the piece’s measure of popularity.
			<em>Period</em>: 1958–69, then each decade. <em>Band</em>: one coloured
			layer of the chart, the share of a period’s Top 10 weeks held by one type.
			<em>Debut</em>: a song’s first week anywhere on the Hot 100. <em>Pts</em>:
			percentage points.
		</p>
	</section>

	<!-- 2 -->
	<section id="reread">
		<h2>2. What to re-read</h2>
		<p>
			Every step whose text or picture changed, most important first, in story
			order within each group. Struck-through words were removed; underlined
			words were added. Step numbers are today’s.
		</p>

		{#each TIERS as tier}
			{@const list = stepsByTier(tier.tier)}
			{#if list.length}
				<h3>{tier.title} <span class="count">({list.length} steps)</span></h3>
				<p class="note">{tier.note}</p>
				{#each list as s}
					<div class="card">
						<label class="card-head">
							<input type="checkbox" />
							<span>
								<strong>Step {s.number}</strong>
								{#if s.text.after}<span class="quote"
										>“{firstWords(s.text.after)}”</span
									>{:else}<span class="quote">(no text box)</span>{/if}
							</span>
						</label>
						<div class="tags">
							{#if s.text.changed}<span class="tag {s.text.when}"
									>Text · {WHEN[s.text.when]}</span
								>{/if}
							{#if s.chart && s.chart.changed}<span class="tag pic"
									>Chart numbers</span
								>{/if}
							{#if s.annotations.length}<span class="tag pic"
									>Example songs</span
								>{/if}
							{#if s.moved}<span class="tag pic"
									>Moved: was step {s.numberBefore}</span
								>{/if}
							{#if s.caption.changed}<span class="tag cap"
									>Screen-reader description · {WHEN[s.caption.when]}</span
								>{/if}
						</div>
						{#if s.text.changed}
							<Diff diff={s.text.diff} />
						{/if}
						{#if s.chart && s.chart.changed}
							<p class="chartline">
								<strong>Love-song share the chart prints:</strong> 1958–69 {s
									.chart.sixtiesBefore}% →
								<strong>{s.chart.sixtiesAfter}%</strong>; 2020s {s.chart
									.modernBefore}% → <strong>{s.chart.modernAfter}%</strong>.
								{#if s.chart.typesBefore.join() !== s.chart.typesAfter.join()}
									The chart now counts {typeList(s.chart.typesAfter)} (was {typeList(
										s.chart.typesBefore
									)}), because of the new reveal order.
								{:else}
									Counts {typeList(s.chart.typesAfter)}.
								{/if}
							</p>
						{/if}
						{#each mismatches.filter((x) => x.step === s.key) as x}
							<p class="warn">
								<strong>Text and chart disagree:</strong>
								{mismatchText(x)}.
							</p>
						{/each}
						{#if s.annotations.length}
							<ul class="anns">
								{#each s.annotations as a}
									<li><span class="song">{a.song}</span>: {annText(a)}.</li>
								{/each}
							</ul>
						{/if}
						{#if s.caption.changed}
							<details>
								<summary>Screen-reader description, old and new</summary>
								<Diff diff={s.caption.diff} />
							</details>
						{/if}
					</div>
				{/each}
			{/if}
		{/each}

		<h3>
			Methods (the “learn more” window) <span class="count"
				>({h.methodsChanged} of {r.methods.length} sections changed)</span
			>
		</h3>
		{#each r.methods.filter((m) => m.changed) as m}
			<div class="card">
				<label class="card-head"
					><input type="checkbox" /><span><strong>{m.title}</strong></span
					></label
				>
				<div class="tags">
					<span class="tag {m.when}">{WHEN[m.when]}</span
					>{#if m.titleBefore && m.titleBefore !== m.title}<span class="tag cap"
							>Was: “{m.titleBefore}”</span
						>{/if}<span class="tag cap"
						>{m.wordsBefore} → {m.wordsAfter} words</span
					>
				</div>
				<details>
					<summary>Old and new text</summary>
					<Diff diff={m.diff} />
				</details>
			</div>
		{/each}

		{#if r.otherText.length}
			<h3>Elsewhere</h3>
			{#each r.otherText as o}
				<div class="card">
					<label class="card-head"
						><input type="checkbox" /><span
							><strong
								>{o.where === "dataDownloadFileName"
									? "Name of the downloaded data file"
									: o.where}</strong
							></span
						></label
					>
					<div class="tags">
						<span class="tag {o.when}">{WHEN[o.when]}</span>
					</div>
					<Diff diff={o.diff} />
				</div>
			{/each}
		{/if}
		<p class="note">
			Also reworded on December 21–22, outside the text file: the hover and
			screen-reader description of each song now says “first appeared on the Hot
			100 in [year]” instead of “released [year]”.
		</p>

		<h3>Claims in the text, checked against today’s data</h3>
		<div class="table-wrap">
			<table>
				<thead
					><tr
						><th>Where</th><th>The text says</th><th>Holds?</th><th
							>What the data shows</th
						></tr
					></thead
				>
				<tbody>
					{#each claimRows as c}
						<tr>
							<td>{c.where}</td>
							<td class="serif">{c.text}</td>
							<td class="verdict {c.holds ? 'ok' : 'bad'}"
								>{c.holds ? "✓ Yes" : "✗ No"}</td
							>
							<td>{c.evidence}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</section>

	<!-- 3 -->
	<section id="bands">
		<h2>3. The band chart, before and after</h2>
		<h3 class="chart-title">
			Heartache now outranks Serenade in {heartacheOver === periods.length
				? "every"
				: heartacheOver} period{heartacheOver === 1 ||
			heartacheOver === periods.length
				? ""
				: "s"}; the biggest single change is {name(big.type)} in the {big.period},
			{fmtPct(big.before)} → {fmtPct(big.after)}
		</h3>
		<p class="note">
			Share of each period’s Top 10 weeks, by type. Gray dashed line with hollow
			dots: the 2024 release. Coloured line with filled dots: now. Shaded
			columns mark the six biggest changes. On a computer, hover a dot for its
			values; the table below lists the largest changes.
		</p>
		<BandMultiples series={bands.series} {types} {periods} {highlight} />

		<h3 class="chart-title">
			All love songs together: the rise from the 1960s to the 2020s is still
			there
		</h3>
		<p class="note">
			The final steps’ picture. Share of Top 10 weeks held by all seven
			love-song types.
		</p>
		<div class="narrow">
			<BandMultiples
				series={loveSeries}
				types={loveType}
				{periods}
				columns={1}
				panelW={460}
				height={200}
			/>
		</div>

		<h3>Largest changes</h3>
		<div class="table-wrap">
			<table class="num">
				<thead
					><tr
						><th>Type</th><th class="left">Period</th><th>2024</th><th>Now</th
						><th>Change</th><th>Of which Dec 21–22</th></tr
					></thead
				>
				<tbody>
					{#each topChanges as c}
						<tr>
							<td class="left"
								><span
									class="dot"
									style="background:{color(c.type)}; border-color:{darken(
										color(c.type),
										0.45
									)}"
								/>{name(c.type)}</td
							>
							<td class="left">{c.period}</td>
							<td>{fmtPct(c.before)}</td>
							<td>{fmtPct(c.after)}</td>
							<td><strong>{fmtSigned(c.change)}</strong></td>
							<td>{fmtSigned(c.thisRound)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		<p class="note">
			“Of which Dec 21–22” is the part of the change made by the December 21–22
			round (mostly the dating rule); the rest came on December 20 (relabelling,
			new data, the band-total fix). The 2024 bands also left out every song
			from the last year of each period, which by itself shifted shares by up to
			a few points.
		</p>

		<h3>Order of the bands, biggest first</h3>
		<p class="note">
			In the piece, non-love songs always sit on top; the love-song bands below
			are sorted by size within each period. The order changed in {h.orderChangedPeriods}
			of 7 periods. Names in bold moved.
		</p>
		<div class="table-wrap">
			<table class="order">
				<thead><tr><th>Period</th><th>2024 release</th><th>Now</th></tr></thead>
				<tbody>
					{#each bands.orderChanges as o}
						<tr>
							<td>{o.period}</td>
							<td
								>{#each o.before as c, i}<span
										class="chip"
										class:moved={o.after[i] !== c}
										><span
											class="dot"
											style="background:{color(c)}; border-color:{darken(
												color(c),
												0.45
											)}"
										/>{i + 1}. {name(c)}</span
									>{/each}</td
							>
							<td
								>{#each o.after as c, i}<span
										class="chip"
										class:moved={o.before[i] !== c}
										><span
											class="dot"
											style="background:{color(c)}; border-color:{darken(
												color(c),
												0.45
											)}"
										/>{i + 1}. {name(c)}</span
									>{/each}</td
							>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</section>

	<!-- 4 -->
	<section id="dating">
		<h2>4. The dating rule</h2>
		<p>
			A song used to sit on the timeline at its first week in the Top 10; it now
			sits at its debut, its first week anywhere on the Hot 100. So nearly every
			song moved earlier, typically by about {dating.medianMoveWeeks} weeks. Songs
			that came back years later now sit at their original debut, carrying all their
			Top 10 weeks with them.
			<strong>The Christmas-song effect:</strong> standards that reached the Top
			10 only in recent Decembers (for example Jingle Bell Rock and Rockin’
			Around The Christmas Tree) count differently: the {xmasMoves.length} of them
			in the table below, with {xmasMoves
				.map((m) => m.weeks)
				.reduce((a, b) => a + b, 0)} Top 10 weeks between them, now count in the
			period they first charted ({xmasPeriods.join(", ")}) rather than the
			recent December they reached the Top 10.
		</p>
		<p>
			<strong>The one exception:</strong> Blinding Lights debuted on {bl.debut},
			which would put it in the {bl.periodIfDebut}. All {bl.weeks} of its Top 10
			weeks came in 2020 or later, so the piece places it at {bl.placedAt}, the
			first chart week of 2020, and it stays the 2020s example in the Heartache
			step (listed in <code>src/data/date-overrides.csv</code>).
		</p>

		<h3 class="chart-title">
			Most songs moved earlier by a few weeks to a few months; {h.redatedOverAYear}
			moved more than a year
		</h3>
		<p class="note">
			How far each of the {fmtInt(h.compared)} songs in both versions moved. Dates
			are stored to about 4 days, so “under a week” includes songs that did not move.
		</p>
		<div
			class="bars"
			role="img"
			aria-label="How far songs moved: {dating.bins
				.map((b) => `${b.label}: ${b.songs} songs`)
				.join('; ')}"
		>
			{#each dating.bins as b}
				<div class="bar-row">
					<div class="bar-label">{b.label}</div>
					<div class="bar-track">
						<div
							class="bar"
							style="width:{Math.max(0.4, (100 * b.songs) / binMax)}%"
							title="{b.label}: {fmtInt(b.songs)} songs ({fmtInt(
								b.earlier
							)} earlier, {fmtInt(b.later)} later)"
						/>
						<span class="bar-value">{fmtInt(b.songs)}</span>
					</div>
				</div>
			{/each}
		</div>
		<p class="note">
			{fmtInt(dating.crossedPeriod.songs)} songs ({fmtInt(
				dating.crossedPeriod.weeks
			)} Top 10 weeks) changed period because of their new date. Biggest flows: {dating.crossedPeriod.flows
				.slice(0, 4)
				.map((f) => `${f.from} → ${f.to}, ${f.songs} songs, ${f.weeks} weeks`)
				.join("; ")}.
		</p>

		<h3>Every song that moved more than a year</h3>
		<div class="table-wrap">
			<table class="num">
				<thead
					><tr
						><th>Song</th><th>Was at</th><th>Now at</th><th>Years</th><th
							>Top 10 weeks</th
						><th class="left">Period</th></tr
					></thead
				>
				<tbody>
					{#each dating.bigMoves as m}
						<tr>
							<td class="left"
								><span class="song">{m.title}</span><br /><span class="perf"
									>{m.performers}</span
								></td
							>
							<td>{m.oldMonth}</td>
							<td>{m.newMonth}</td>
							<td>{fmtSigned(m.years, "")}</td>
							<td>{m.weeks}</td>
							<td class="left"
								>{m.oldPeriod === m.newPeriod
									? m.newPeriod
									: `${m.oldPeriod} → ${m.newPeriod}`}</td
							>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		{#if dating.addedFarBack.length}
			<p class="note">
				Also placed well before their first Top 10 week, but new since 2024 so
				not in the table: {dating.addedFarBack
					.map(
						(a) =>
							`${a.title} (${a.performers}), at ${a.newMonth}, first in the Top 10 ${a.firstTop10Month}`
					)
					.join("; ")}.
			</p>
		{/if}
	</section>

	<!-- 5 -->
	<section id="songs">
		<h2>5. Songs added, merged, split, renamed and relabelled</h2>
		<div class="table-wrap">
			<table>
				<thead><tr><th>Change</th><th>Songs</th><th>Why</th></tr></thead>
				<tbody>
					<tr
						><td>Added: new hits</td><td class="n"
							>{fmtInt(added.new.songs.length)}</td
						><td>{added.new.label}.</td></tr
					>
					<tr
						><td>Added: split</td><td class="n"
							>{fmtInt(added.split.songs.length)}</td
						><td
							>{added.split.label}: {songs.split
								.map(
									(s) =>
										`${s.after[0].title} (${s.after[0].performers}), now ${s.after.map((a) => `${a.month}, ${a.weeks} weeks`).join(" and ")}`
								)
								.join("; ")}.</td
						></tr
					>
					{#if added.missing2024.songs.length}<tr
							><td>Added: missing in 2024</td><td class="n"
								>{fmtInt(added.missing2024.songs.length)}</td
							><td>{added.missing2024.label}.</td></tr
						>{/if}
					<tr
						><td>Merged</td><td class="n">{fmtInt(h.mergedRows)}</td><td
							>One record that the 2024 data counted twice because its billing
							changed; now one song with all its weeks.</td
						></tr
					>
					<tr
						><td>Renamed</td><td class="n">{fmtInt(h.renamed)}</td><td
							>Same song; the chart source spells the title differently.</td
						></tr
					>
					<tr
						><td>Artists written differently</td><td class="n"
							>{fmtInt(h.artistNamesSongs)}</td
						><td
							>Same song; its artists now come from the data repo under one
							standard name each ({fmtInt(songs.artistNames.changes.length)} distinct
							changes, listed below).</td
						></tr
					>
					<tr
						><td>Removed</td><td class="n">{fmtInt(h.removed)}</td><td
							>{h.removed
								? "See list below."
								: "No song from 2024 is missing today."}</td
						></tr
					>
					<tr
						><td>Top 10 weeks changed</td><td class="n"
							>{fmtInt(songs.weeksChangesCount)}</td
						><td
							>Mostly songs still charting in September 2023 that kept adding
							weeks; a few from the chart fixes.</td
						></tr
					>
					<tr
						><td>Relabelled</td><td class="n">{fmtInt(h.relabelled)}</td><td
							>The December 20 relabelling of every song. The December 21–22
							round changed {fmtInt(h.round.relabelled)} labels.</td
						></tr
					>
				</tbody>
			</table>
		</div>

		<h3>Merged</h3>
		<ul class="compact">
			{#each songs.merged as m}
				<li>
					<span class="song">{m.into.title}</span>: {m.from
						.map((f) => `${f.performers} (${f.weeks} wks)`)
						.join(" + ")} → {m.into.performers}, {m.into.weeks} weeks, type {name(
						m.into.type
					)}
				</li>
			{/each}
		</ul>
		<h3>Renamed</h3>
		<ul class="compact">
			{#each songs.renamed as m}
				<li>
					<span class="song">{m.from.title}</span> →
					<span class="song">{m.to.title}</span>
					({m.to.performers})
				</li>
			{/each}
		</ul>
		<h3>Artists written differently</h3>
		<details>
			<summary
				>{fmtInt(songs.artistNames.changes.length)} changes across {fmtInt(
					h.artistNamesSongs
				)} songs (December 23: artists taken from the data repo)</summary
			>
			<ul class="compact">
				{#each songs.artistNames.changes as c}
					<li>
						{c.from} → {c.to}
						<span class="count"
							>({c.songs === 1 ? c.example : `${c.songs} songs`})</span
						>
					</li>
				{/each}
			</ul>
		</details>
		<p class="note">
			Not a change against 2024, but worth knowing: the December 20 draft had
			swapped “The Love I Lost (Part 1)” (Harold Melvin And The Blue Notes) for
			a wrongly named “The Whole Town’s Laughing At Me”; December 21–22 put it
			back. Levitating, 34+35 and Karma were merged on December 21–22; the other
			merges above came with the December 20 data.
		</p>

		<h3>Songs of each type</h3>
		<div class="table-wrap">
			<table class="num">
				<thead
					><tr
						><th>Type</th><th>2024</th><th>2026</th><th>Change</th><th
							>% change</th
						></tr
					></thead
				>
				<tbody>
					{#each typeCounts as t}
						<tr>
							<td class="left"
								>{#if t.type != null}<span
										class="dot"
										style="background:{color(t.type)}; border-color:{darken(
											color(t.type),
											0.45
										)}"
									/>{name(t.type)}{:else}<strong>All songs</strong>{/if}</td
							>
							<td>{fmtInt(t.before)}</td>
							<td>{fmtInt(t.after)}</td>
							<td>{fmtSignedInt(t.after - t.before)}</td>
							<td>{fmtSigned((100 * (t.after - t.before)) / t.before, "%")}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		<p class="note">
			All songs in each version, so 2026 includes the {fmtInt(h.added)} added songs.
			Most of the change comes from relabelling.
		</p>
		<details>
			<summary>Which type songs moved from and to</summary>
			<p class="note">
				Songs in both versions, by 2024 type (rows) and today’s type (columns).
				Darker cells hold more songs; the diagonal (same type) is left blank
				with its count in gray.
			</p>
			<div class="table-wrap">
				<table class="matrix">
					<thead>
						<tr
							><th class="corner">2024 ↓ · now →</th>{#each types as t}<th
									><span
										class="dot"
										style="background:{t.color}; border-color:{darken(
											t.color,
											0.45
										)}"
									/>{t.name}</th
								>{/each}</tr
						>
					</thead>
					<tbody>
						{#each songs.relabelMatrix as row, i}
							<tr>
								<th class="rowh"
									><span
										class="dot"
										style="background:{types[i].color}; border-color:{darken(
											types[i].color,
											0.45
										)}"
									/>{types[i].name}</th
								>
								{#each row as v, j}
									<td
										style="background:{cellColor(v, i, j)}; color:{i !== j &&
										v / mMax > 0.5
											? '#fff'
											: i === j
												? 'var(--color-gray-500)'
												: 'var(--color-gray-900)'}"
										title="{types[i].name} → {types[j].name}: {v} songs"
										>{v || ""}</td
									>
								{/each}
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</details>
		<details>
			<summary
				>The {songs.biggestRelabelled.length} relabelled songs with the most Top
				10 weeks</summary
			>
			<div class="table-wrap">
				<table class="num">
					<thead
						><tr
							><th>Song</th><th>Top 10 weeks</th><th>2024 type</th><th>Now</th
							></tr
						></thead
					>
					<tbody>
						{#each songs.biggestRelabelled as s}
							<tr
								><td class="left"
									><span class="song">{s.title}</span>
									<span class="perf">{s.performers}, {s.month}</span></td
								><td>{s.weeks}</td><td class="left">{name(s.typeBefore)}</td><td
									class="left">{name(s.type)}</td
								></tr
							>
						{/each}
					</tbody>
				</table>
			</div>
		</details>
		<details>
			<summary
				>All {fmtInt(added.new.songs.length)} new hits since September 2023</summary
			>
			<div class="table-wrap">
				<table class="num">
					<thead
						><tr
							><th>Song</th><th>Debut</th><th>Top 10 weeks</th><th>Type</th></tr
						></thead
					>
					<tbody>
						{#each added.new.songs as s}
							<tr
								><td class="left"
									><span class="song">{s.title}</span>
									<span class="perf">{s.performers}</span></td
								><td>{s.month}</td><td>{s.weeks}</td><td class="left"
									>{name(s.type)}</td
								></tr
							>
						{/each}
					</tbody>
				</table>
			</div>
		</details>
		<details>
			<summary
				>The {songs.weeksChanges.length} biggest changes in Top 10 weeks (of {songs.weeksChangesCount})</summary
			>
			<div class="table-wrap">
				<table class="num">
					<thead><tr><th>Song</th><th>2024</th><th>Now</th></tr></thead>
					<tbody>
						{#each songs.weeksChanges as s}
							<tr
								><td class="left"
									><span class="song">{s.title}</span>
									<span class="perf">{s.performers}</span></td
								><td>{s.weeksBefore}</td><td>{s.weeks}</td></tr
							>
						{/each}
					</tbody>
				</table>
			</div>
		</details>
	</section>

	<!-- 6 -->
	<section id="figures">
		<h2>6. Figures in the text</h2>
		<p class="note">
			Every figure the text now takes from <code
				>src/data/copy-figures.json</code
			>, with what the 2024 text said in the same place. “—” means the sentence
			around it is new or was reworded, so there is no old value to set beside
			it. ✓ means this page recomputed the figure from the data and got the same
			answer.
		</p>
		<div class="table-wrap">
			<table>
				<thead
					><tr><th>Figure</th><th>2024 text</th><th>Now</th><th>Check</th></tr
					></thead
				>
				<tbody>
					{#each figures.rows as f}
						<tr class:same={f.before.length === 1 && f.before[0] === f.after}>
							<td>{FIGURE_LABELS[f.key] || f.key}</td>
							<td class="serif"
								>{f.before.length ? f.before.join(" / ") : "—"}</td
							>
							<td class="serif"><strong>{f.after}</strong></td>
							<td
								>{#if check[f.key]}{check[f.key].agrees
										? "✓"
										: "✗"}{#if check[f.key].note}
										<span class="perf">({check[f.key].note})</span
										>{/if}{/if}</td
							>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		<p class="note">
			Of these, changed on December 21–22 (against the December 20 draft): {figureChangesThisRound
				.map(
					(f) =>
						`${FIGURE_LABELS[f.key] || f.key}, ${f.draft.join(" / ")} → ${f.after}`
				)
				.join("; ")}.
		</p>
	</section>

	<!-- 7 -->
	<section id="unchanged">
		<h2>7. What did not change</h2>
		<ul>
			<li>
				The seven love-song types and their names, and the non-love category:
				both versions use the same {r.unchanged.typesUsedAfter.length} codes.
			</li>
			<li>
				The story’s steps: the same {r.unchanged.stepCountAfter} steps{r
					.unchanged.sameStepKeys
					? ""
					: " (with differences)"}; only Love Song for the Self and Sexual
				Confidence swapped places (see step cards marked “Moved”).
			</li>
			<li>
				The measure of popularity (Top 10 weeks) and the periods (1958–69, then
				decades).
			</li>
			<li>
				The direction of the argument: Serenades fall from the 1960s to the
				2020s ({fmtPct(bands.series[1].before[0])} → {fmtPct(
					bands.series[1].before[6]
				)} in 2024; {fmtPct(bands.series[1].after[0])} → {fmtPct(
					bands.series[1].after[6]
				)} now), and all love songs together rise ({fmtPct(cb.allLove1960s)} → {fmtPct(
					cb.allLove2020s
				)} in 2024; {fmtPct(ca.allLove1960s)} → {fmtPct(ca.allLove2020s)} now).
			</li>
			<li>
				The December 21–22 round changed no song’s type ({fmtInt(
					h.round.relabelled
				)} labels changed against the December 20 draft). Against 2024, labels did
				change: see section 5.
			</li>
			<li>
				All {r.annotations.count} example songs named on the chart {r
					.annotations.allResolve
					? "are found in today’s data at the year the story looks them up"
					: "— NOT all are found in today’s data"}.
			</li>
		</ul>
	</section>

	<!-- 8 -->
	<section id="loose-ends">
		<h2>8. Known loose ends</h2>
		<ul>
			<li>
				<strong>pudding.cool still shows the {meta.before.date} release.</strong
				>
				It changes only when <code>make pudding</code> is run with The Pudding’s
				AWS credentials. Until then, the 2026 version is only on GitHub Pages.
			</li>
			{#each mismatches as x}<li>
					<strong>Step {x.stepNumber}: text and chart disagree.</strong>
					{mismatchText(x)[0].toUpperCase() + mismatchText(x).slice(1)}.
				</li>{/each}
			<li>
				The number of Serenades in step 5 is rounded: the text says {check
					.serenadeSongs.inFile}; there are {check.serenadeSongs.note}.
			</li>
			<li>
				Screen-reader descriptions that describe a shape (for example “thinning
				out from the 2000s on”) were not checked against the new data; the
				claims table in section 2 covers the ones that state a ranking.
			</li>
			{#if ca.selfLeastPopular.length === periods.length}<li>
					The Love Song for the Self description says “least popular category in
					almost every decade”; it is now the smallest band in every period.
				</li>{/if}
			<li>
				On December 21–22, {yearChanges.length} example songs are now looked up at
				a different year so they still appear after the dating change: {yearChanges
					.map((a) => `${a.song} (${a.draftYear} → ${a.after.year})`)
					.join(", ")}. Blinding Lights’ lookup was changed and then restored
				when its date exception was added, so it ends unchanged.
			</li>
		</ul>
		<p class="foot">
			Numbers on this page are computed by <code>tasks/dev-2026-update.js</code>
			(run <code>npm run dev-2026-update</code>) from the 2024 release and
			December 20 draft saved under
			<code>src/routes/dev/2026-update/baseline/</code>
			and today’s data{meta.after.sourceCommit
				? ` (last data or story change: ${meta.after.sourceCommit})`
				: ""}.
		</p>
	</section>
</article>

<style>
	:global(body) {
		background: var(--color-bg);
	}
	article {
		max-width: 980px;
		margin: 0 auto;
		padding: 32px 20px 80px;
		font-family: var(--sans);
		color: var(--color-gray-900);
		font-size: 16px;
		line-height: 1.5;
	}
	h1 {
		font-family: var(--serif);
		font-size: clamp(28px, 5vw, 40px);
		line-height: 1.15;
		margin: 4px 0 8px;
	}
	h2 {
		font-family: var(--serif);
		font-size: 26px;
		margin: 48px 0 12px;
		padding-top: 12px;
		border-top: 2px solid var(--color-gray-900);
	}
	h3 {
		font-size: 17px;
		margin: 28px 0 6px;
	}
	.chart-title {
		font-family: var(--serif);
		font-size: 20px;
		line-height: 1.3;
	}
	.kicker {
		font-size: 12px;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: var(--color-gray-600);
		margin: 0;
	}
	.dek {
		font-family: var(--serif);
		font-size: 18px;
		margin: 0 0 16px;
	}
	.baseline {
		background: #fff;
		border-left: 4px solid var(--color-gray-900);
		padding: 12px 16px;
		font-size: 15px;
	}
	nav {
		display: flex;
		flex-wrap: wrap;
		gap: 6px 16px;
		margin: 20px 0 0;
		font-size: 14px;
	}
	a {
		color: inherit;
	}
	p {
		margin: 0 0 12px;
	}
	.note {
		font-size: 14px;
		color: var(--color-gray-700);
	}
	.tiles {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
		gap: 10px;
		margin: 8px 0 20px;
	}
	.tile {
		background: #fff;
		border-radius: 6px;
		padding: 10px 12px;
	}
	.tl {
		font-size: 13px;
		color: var(--color-gray-700);
	}
	.tv {
		font-size: 24px;
		font-weight: 700;
		line-height: 1.2;
	}
	.rounds {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 16px;
		margin: 16px 0;
	}
	.rounds > div {
		background: #fff;
		border-radius: 6px;
		padding: 4px 16px 8px;
	}
	.rounds h3 {
		margin-top: 12px;
	}
	.rounds ul {
		padding-left: 18px;
		font-size: 14px;
	}
	.rounds li {
		margin-bottom: 4px;
	}
	.defs {
		font-size: 14px;
	}
	.count {
		font-weight: 400;
		color: var(--color-gray-600);
	}
	.card {
		background: #fff;
		border-radius: 6px;
		padding: 12px 16px;
		margin: 10px 0;
	}
	.card-head {
		display: flex;
		gap: 10px;
		align-items: baseline;
		cursor: pointer;
	}
	.card-head input {
		transform: translateY(2px);
		flex: none;
	}
	.quote {
		font-family: var(--serif);
		color: var(--color-gray-700);
		margin-left: 4px;
	}
	.tags {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin: 8px 0 10px 24px;
	}
	.tag {
		font-size: 12px;
		padding: 1px 8px;
		border-radius: 10px;
		border: 1px solid var(--color-gray-400);
		background: var(--color-gray-50);
		max-width: 100%;
	}
	.tag.draft {
		border-color: #6d5bd0;
		background: #efecff;
	}
	.tag.round {
		border-color: #1f7a4d;
		background: #e2f5ea;
	}
	.tag.both {
		border-color: #a05a00;
		background: #fff0dc;
	}
	.tag.pic {
		border-color: #2b6cb0;
		background: #e6f0fb;
	}
	h3 .tag {
		font-weight: 400;
		vertical-align: middle;
	}
	.warn {
		font-size: 14px;
		background: #fff4d6;
		border-left: 3px solid #a05a00;
		padding: 6px 10px;
		margin: 8px 0;
	}
	.chartline {
		font-size: 14px;
		margin: 10px 0 4px;
	}
	.anns {
		font-size: 14px;
		margin: 6px 0;
		padding-left: 18px;
	}
	details {
		margin-top: 8px;
		font-size: 14px;
	}
	summary {
		cursor: pointer;
		color: var(--color-gray-800);
	}
	details[open] summary {
		margin-bottom: 8px;
	}
	.song {
		font-style: italic;
	}
	.perf {
		color: var(--color-gray-600);
		font-size: 13px;
	}
	.table-wrap {
		overflow-x: auto;
		margin: 8px 0 12px;
	}
	table {
		border-collapse: collapse;
		width: 100%;
		font-size: 14px;
		background: #fff;
	}
	th,
	td {
		text-align: left;
		padding: 6px 8px;
		border-bottom: 1px solid var(--color-gray-200);
		vertical-align: top;
	}
	th {
		font-weight: 700;
		font-size: 13px;
		background: var(--color-gray-50);
	}
	table.num td,
	table.num th {
		text-align: right;
		font-variant-numeric: tabular-nums;
	}
	table.num td.left,
	table.num th.left,
	table.num th:first-child {
		text-align: left;
	}
	td.n {
		text-align: right;
		font-variant-numeric: tabular-nums;
	}
	.serif {
		font-family: var(--serif);
	}
	.verdict {
		white-space: nowrap;
		font-weight: 700;
	}
	.verdict.bad {
		color: #b42318;
	}
	tr.same td {
		color: var(--color-gray-600);
	}
	.dot {
		display: inline-block;
		width: 9px;
		height: 9px;
		border-radius: 50%;
		border: 1px solid;
		margin-right: 5px;
		vertical-align: baseline;
	}
	.chip {
		display: block;
		white-space: nowrap;
		font-size: 13px;
	}
	.chip.moved {
		font-weight: 700;
	}
	table.order td {
		width: 40%;
	}
	table.order td:first-child {
		width: 20%;
	}
	.narrow {
		max-width: 520px;
	}
	.bars {
		margin: 8px 0 12px;
		max-width: 720px;
	}
	.bar-row {
		display: grid;
		grid-template-columns: 110px 1fr;
		align-items: center;
		gap: 8px;
		margin: 4px 0;
		font-size: 14px;
	}
	.bar-track {
		display: flex;
		align-items: center;
		gap: 6px;
		min-width: 0;
	}
	.bar {
		height: 18px;
		background: var(--color-gray-700);
		border-radius: 0 4px 4px 0;
	}
	.bar-value {
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}
	ul.compact {
		font-size: 14px;
		padding-left: 18px;
	}
	table.matrix {
		width: auto;
		font-size: 13px;
	}
	table.matrix td {
		text-align: center;
		min-width: 38px;
		font-variant-numeric: tabular-nums;
		border: 2px solid #fff;
	}
	table.matrix thead th {
		vertical-align: bottom;
		font-weight: 400;
		font-size: 12px;
		max-width: 80px;
	}
	table.matrix .rowh {
		white-space: nowrap;
		font-weight: 400;
	}
	code {
		font-family: var(--mono);
		font-size: 0.9em;
		overflow-wrap: anywhere;
	}
	.foot {
		font-size: 13px;
		color: var(--color-gray-600);
		margin-top: 24px;
	}
	@media (max-width: 640px) {
		article {
			padding: 20px 14px 60px;
		}
		.rounds {
			grid-template-columns: 1fr;
		}
		.tags {
			margin-left: 0;
		}
		.tv {
			font-size: 20px;
		}
		.bar-row {
			grid-template-columns: 90px 1fr;
		}
	}
</style>

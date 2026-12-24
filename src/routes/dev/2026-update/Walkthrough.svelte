<script>
	// Walk-through of the 2026 update: a summary, then every story step in two columns (the 2024 release beside
	// today's piece) with a screenshot and the text, changed words marked. Not linked from the piece.
	// Numbers and text come from report.json (`npm run dev-2026-update`); the screenshots under
	// static/dev/2026-update/screens/ come from tasks/dev-2026-update-screens.js.
	import r from "./report.json";
	import Diff from "./Diff.svelte";
	import { fmtInt, fmtPct, WHEN } from "./util.js";

	const { meta, headline: h, claims, songs, figures } = r;
	const T = Object.fromEntries(meta.types.map((t) => [t.code, t]));
	const name = (c) => T[c].name;
	const figure = (k) => figures.rows.find((f) => f.key === k).after;
	const pad = (n) => String(n).padStart(2, "0");
	const shot = (side, n) => `../screens/${side}-${pad(n)}.webp`;
	const whole = (text) => [["=", text || ""]];
	const firstWords = (t, n = 9) => {
		const w = t.split(/\s+/).filter(Boolean);
		return w.slice(0, n).join(" ") + (w.length > n ? "…" : "");
	};

	const typeList = (codes) =>
		codes.length === 7
			? "all seven love-song types"
			: codes.map(name).join(", ");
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
	// An example song that only shifts by a year or less: nothing a reader would notice.
	const barelyMoved = (a) =>
		a.changes.join() === "year" && Math.abs(a.after.year - a.before.year) <= 1;
	const stepChanged = (s) =>
		s.text.changed ||
		(s.chart && s.chart.changed) ||
		!s.annotations.every(barelyMoved) ||
		s.moved;
	const changedSteps = r.steps.filter(stepChanged);

	// Artist searches whose results differ (the same list as SEARCHES in tasks/dev-2026-update-screens.js).
	const SEARCHES = [
		{
			q: "diddy",
			note: "In 2024 his songs were spread over four names: P. Diddy, Diddy, Puff Daddy and Puff Daddy & The Family. Now one name, Diddy, finds them all."
		},
		{
			q: "nelson",
			note: "Ricky Nelson and Rick Nelson were two results in 2024; now one."
		},
		{
			q: "jackson",
			note: "Jackson 5 and The Jacksons were two results in 2024; now one, The Jackson 5."
		},
		{
			q: "mellencamp",
			note: "John Cougar, John Cougar Mellencamp and John Mellencamp are now one artist, John Mellencamp (“cougar” finds nothing today)."
		},
		{
			q: "kool",
			note: "A leader and their own band are now two artists in search: Kool, and The Gang. The song text still reads “Kool & The Gang”."
		}
	];
	const ca = claims.after;
	const cb = claims.before;
</script>

<svelte:head>
	<title>Walk-through of the 2026 update · Is the Love Song Dying?</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<article>
	<header>
		<p class="kicker">Internal review page · not linked from the piece</p>
		<h1>Walk-through: the piece in 2024 and now</h1>
		<p class="dek">
			Every step of “Is the Love Song Dying?”, the version on
			<a href={meta.before.liveUrl}>pudding.cool</a>
			({meta.before.label}, {meta.before.date}) on the left and today’s piece on
			the right. For the song-by-song detail, see the
			<a href="../">full review report</a>. David’s discussion notes are in
			<a
				href="https://docs.google.com/document/d/1qE1fGSj9MPJk97LRQFmhPmBE_t7GSUcMqYbAPqCYEgw/edit?tab=t.0"
				>this Google Doc</a
			>.
		</p>
	</header>

	<nav aria-label="Sections">
		<a href="#summary">Summary</a><a href="#steps">Step by step</a><a
			href="#search">Artist search</a
		><a href="#methods">Methods text</a>
	</nav>

	<section id="summary">
		<h2>Summary</h2>
		<div class="tiles">
			<div class="tile">
				<div class="tl">Songs</div>
				<div class="tv">{fmtInt(h.songsBefore)} → {fmtInt(h.songsAfter)}</div>
			</div>
			<div class="tile">
				<div class="tl">Data through</div>
				<div class="tv small">{figure("lastChartMonth")}</div>
			</div>
			<div class="tile">
				<div class="tl">Labels changed</div>
				<div class="tv">{fmtInt(h.relabelled)}</div>
			</div>
			<div class="tile">
				<div class="tl">Songs re-dated</div>
				<div class="tv">{fmtInt(h.redated)}</div>
			</div>
			<div class="tile">
				<div class="tl">Steps with new text</div>
				<div class="tv">{h.stepsTextChanged} of {h.stepsTotal}</div>
			</div>
			<div class="tile">
				<div class="tl">Steps that look different</div>
				<div class="tv">{changedSteps.length} of {h.stepsTotal}</div>
			</div>
		</div>
		<p>
			<strong>The conclusion holds.</strong> All love songs took {fmtPct(
				ca.allLove1960s
			)} of Top 10 weeks in 1958–69 and {fmtPct(ca.allLove2020s)} in the 2020s (2024
			release: {fmtPct(cb.allLove1960s)} and {fmtPct(cb.allLove2020s)}).
		</p>
		<ul class="what">
			<li>
				<strong>Data.</strong> The piece runs to {figure("lastChartMonth")} instead
				of {meta.before.dataThrough}: {fmtInt(h.added)} songs added, {fmtInt(
					h.mergedRows
				)} duplicates merged, none removed.
			</li>
			<li>
				<strong>Labels.</strong> Every song was relabelled from scratch with
				Claude Sonnet 5.5 (2024: GPT4o). {fmtInt(h.relabelled)} of the {fmtInt(
					h.compared
				)} songs in both versions ({h.relabelledPct}%) got a different type; for {fmtInt(
					h.loveFlip
				)} the change was between love song and not.
			</li>
			<li>
				<strong>Dates.</strong> Each song now sits at its first week anywhere on
				the Hot 100, not its first week in the Top 10, so {fmtInt(h.redated)} songs
				moved earlier, most by a few weeks (median {h.medianMoveWeeks}).
			</li>
			<li>
				<strong>Story order.</strong> Love Song for the Self is now revealed before
				Sexual Confidence, which becomes the last type (steps 20–23).
			</li>
			<li>
				<strong>Text.</strong>
				{h.stepsTextChanged} steps have new wording, mostly new numbers; {h.methodsChanged}
				of {r.methods.length} methods sections changed. Every figure in the text
				is now computed from the data.
			</li>
			<li>
				<strong>Methods.</strong> How we came up with the seven types reads as
				it did in 2024, with only typos fixed. The labeling section now covers
				two phases: the 2024 release (nearly the original text) and the 2026
				update (new). The data-source section covers the new sources and dates.
				See
				<a href="#methods">Methods text</a>.
			</li>
			<li>
				<strong>Artists.</strong> Artists come from the shared data repo under
				one standard name each, which changes how {fmtInt(h.artistNamesSongs)} songs’
				artists are written and what the <a href="#search">artist search</a> finds.
			</li>
			<li>
				<strong>Interaction.</strong> Playable example songs show a progress border
				and dim the other examples; two audio clips were added; mobile tap regions
				flash briefly instead of staying gray. On the last chart step (25), the chart
				now slides down to make room for the search bars, which then fade in; it
				used to jump.
			</li>
		</ul>
	</section>

	<section id="steps">
		<h2>Step by step</h2>
		<p class="note">
			Left: {meta.before.label}. Right: the piece today. In the text,
			<del>struck-through words</del> were removed and
			<ins>underlined words</ins> were added. Text that is the same in both is gray.
			Screenshots are 1280 × 800; click one to open it full size. Steps that look
			the same in both versions, or where an example song only moves by a year or
			less, are closed; click one to open it. The bubbles settle in slightly different
			places on every load, so small differences in their positions mean nothing.
		</p>
		<p class="jump">
			<strong>Steps with changes:</strong>
			{#each changedSteps as s}<a href="#step-{s.number}">{s.number}</a>{/each}
		</p>

		{#each r.steps as s}
			<!-- a step that looks the same in both versions (see stepChanged) is collapsed until clicked -->
			<svelte:element
				this={stepChanged(s) ? "div" : "details"}
				class="step"
				class:same={!stepChanged(s)}
				id="step-{s.number}"
			>
				<svelte:element
					this={stepChanged(s) ? "div" : "summary"}
					class="step-head"
				>
					<h3>Step {s.number}</h3>
					<div class="tags">
						{#if s.text.changed}<span class="tag text"
								>Text · {WHEN[s.text.when]}</span
							>{/if}
						{#if s.chart && s.chart.changed}<span class="tag pic"
								>Chart numbers</span
							>{/if}
						{#if !s.annotations.every(barelyMoved)}<span class="tag pic"
								>Example songs</span
							>{/if}
						{#if s.moved}<span class="tag pic"
								>Moved: was step {s.numberBefore}</span
							>{/if}
						{#if !stepChanged(s)}<span class="tag none"
								>{s.annotations.length
									? "Only an example song’s year changed, by one"
									: s.caption.changed
										? "Only the screen-reader description changed"
										: "No change"}</span
							><span class="quote"
								>{s.text.after
									? `“${firstWords(s.text.after)}”`
									: "(no text box)"}</span
							>{/if}
					</div>
				</svelte:element>
				<div class="cols">
					<figure>
						<figcaption>
							2024 (pudding.cool){#if s.moved}, step {s.numberBefore}{/if}
						</figcaption>
						<a href={shot("before", s.numberBefore)}
							><img
								src={shot("before", s.numberBefore)}
								alt="Step {s.numberBefore} in the 2024 release"
								width="1280"
								height="800"
								loading="lazy"
							/></a
						>
					</figure>
					<figure>
						<figcaption>Now</figcaption>
						<a href={shot("after", s.number)}
							><img
								src={shot("after", s.number)}
								alt="Step {s.number} today"
								width="1280"
								height="800"
								loading="lazy"
							/></a
						>
					</figure>
				</div>
				{#if s.text.before || s.text.after}
					<Diff
						diff={s.text.changed ? s.text.diff : whole(s.text.after)}
						beforeLabel=""
						afterLabel=""
					/>
				{/if}
				{#if s.chart && s.chart.changed}
					<p class="detail">
						<strong>Love-song share the chart prints:</strong> 1958–69
						{s.chart.sixtiesBefore}% → <strong>{s.chart.sixtiesAfter}%</strong>;
						2020s {s.chart.modernBefore}% →
						<strong>{s.chart.modernAfter}%</strong>.
						{#if s.chart.typesBefore.join() !== s.chart.typesAfter.join()}
							The chart now counts {typeList(s.chart.typesAfter)} (was {typeList(
								s.chart.typesBefore
							)}), because of the new reveal order.
						{/if}
					</p>
				{/if}
				{#if s.annotations.length}
					<ul class="detail">
						{#each s.annotations as a}
							<li><span class="song">{a.song}</span>: {annText(a)}.</li>
						{/each}
					</ul>
				{/if}
				{#if s.caption.changed}
					<details>
						<summary
							>Screen-reader description of the chart, old and new</summary
						>
						<Diff diff={s.caption.diff} />
					</details>
				{/if}
			</svelte:element>
		{/each}
		<p class="note">
			Step 26, the closing credits, has no screenshot here; its “learn more”
			text is under <a href="#methods">Methods text</a>.
		</p>
	</section>

	<section id="search">
		<h2>Artist search</h2>
		<p>
			The “Highlight artists…” box on the last steps lists every artist whose
			name contains what you type. In 2024 an artist had one entry per spelling
			or billing on the chart; now each artist has one standard name, taken from
			the data repo. {fmtInt(songs.artistNames.changes.length)} distinct changes
			touch
			{fmtInt(h.artistNamesSongs)} songs (the
			<a href="../#songs">full list</a> is in the review report). Five searches where
			the results differ:
		</p>
		{#each SEARCHES as s}
			<div class="step">
				<div class="step-head">
					<h3>Typing “{s.q}”</h3>
				</div>
				<p class="detail first">{s.note}</p>
				<div class="cols">
					<figure>
						<figcaption>2024 (pudding.cool)</figcaption>
						<a href="../screens/before-search-{s.q}.webp"
							><img
								src="../screens/before-search-{s.q}.webp"
								alt="Results for “{s.q}” in the 2024 release"
								width="1280"
								height="560"
								loading="lazy"
							/></a
						>
					</figure>
					<figure>
						<figcaption>Now</figcaption>
						<a href="../screens/after-search-{s.q}.webp"
							><img
								src="../screens/after-search-{s.q}.webp"
								alt="Results for “{s.q}” today"
								width="1280"
								height="560"
								loading="lazy"
							/></a
						>
					</figure>
				</div>
			</div>
		{/each}
		<div class="step">
			<div class="step-head">
				<h3>Choosing the first result for “diddy”</h3>
			</div>
			<p class="detail first">
				The chosen artist’s songs are outlined on the chart and listed in the
				song box. In 2024 the first result, P. Diddy, outlined 5 songs; today
				Diddy outlines 15, including those billed as Puff Daddy.
			</p>
			<div class="cols">
				<figure>
					<figcaption>2024 (pudding.cool)</figcaption>
					<a href="../screens/before-search-diddy-selected.webp"
						><img
							src="../screens/before-search-diddy-selected.webp"
							alt="P. Diddy selected in the 2024 release"
							width="1280"
							height="800"
							loading="lazy"
						/></a
					>
				</figure>
				<figure>
					<figcaption>Now</figcaption>
					<a href="../screens/after-search-diddy-selected.webp"
						><img
							src="../screens/after-search-diddy-selected.webp"
							alt="Diddy selected today"
							width="1280"
							height="800"
							loading="lazy"
						/></a
					>
				</figure>
			</div>
		</div>
	</section>

	<section id="methods">
		<h2>Methods text</h2>
		<p>
			The “learn more” window at the end of the piece. {h.methodsChanged} of {r
				.methods.length} sections changed; the others are word for word the same.
		</p>
		{#each r.methods as m}
			<div class="step" class:same={!m.changed}>
				<div class="step-head">
					<h3>{m.title}</h3>
					<div class="tags">
						{#if m.changed}<span class="tag text">{WHEN[m.when]}</span><span
								class="tag none">{m.wordsBefore} → {m.wordsAfter} words</span
							>{:else}<span class="tag none">No change</span>{/if}
					</div>
				</div>
				{#if m.changed}
					<Diff diff={m.diff} />
				{/if}
			</div>
		{/each}
		{#each r.otherText as o}
			<div class="step">
				<div class="step-head">
					<h3>
						{o.where === "dataDownloadFileName"
							? "Name of the downloaded data file"
							: o.where}
					</h3>
					<div class="tags"><span class="tag text">{WHEN[o.when]}</span></div>
				</div>
				<Diff diff={o.diff} />
			</div>
		{/each}
	</section>
</article>

<style>
	:global(body) {
		background: var(--color-bg);
	}
	article {
		max-width: 1320px;
		margin: 0 auto;
		padding: 32px 20px 80px;
		font-family: var(--sans);
		color: var(--color-gray-900);
		font-size: 16px;
		line-height: 1.5;
	}
	header,
	#summary,
	#steps > p,
	#search > p,
	#methods > p {
		max-width: 860px;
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
		margin: 0;
	}
	a {
		color: inherit;
	}
	.kicker {
		font-size: 13px;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: var(--color-gray-600);
		margin: 0;
	}
	.dek {
		font-size: 18px;
		margin: 0 0 12px;
	}
	nav {
		display: flex;
		flex-wrap: wrap;
		gap: 6px 16px;
		font-size: 14px;
		margin-top: 16px;
	}
	.tiles {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
		gap: 10px;
		margin: 16px 0;
	}
	.tile {
		border: 1px solid var(--color-gray-300);
		border-radius: 6px;
		padding: 10px 12px;
		background: #fffaf0;
	}
	.tl {
		font-size: 12px;
		color: var(--color-gray-600);
	}
	.tv {
		font-size: 22px;
		font-weight: 700;
		white-space: nowrap;
	}
	.tv.small {
		font-size: 17px;
		line-height: 33px;
	}
	.what {
		padding-left: 20px;
	}
	.what li {
		margin-bottom: 6px;
	}
	.note {
		font-size: 14px;
		color: var(--color-gray-700);
	}
	.jump {
		font-size: 14px;
		display: flex;
		flex-wrap: wrap;
		gap: 4px 10px;
	}
	.step {
		border: 1px solid var(--color-gray-300);
		border-radius: 8px;
		padding: 14px 16px 16px;
		margin: 18px 0;
		background: #fffaf0;
	}
	.step.same {
		background: transparent;
	}
	.step-head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px 12px;
		margin-bottom: 10px;
	}
	summary.step-head {
		cursor: pointer;
		margin-bottom: 0;
		list-style: none;
	}
	summary.step-head::-webkit-details-marker {
		display: none;
	}
	summary.step-head::before {
		content: "▸";
		color: var(--color-gray-600);
	}
	details[open] > summary.step-head::before {
		content: "▾";
	}
	details[open] > summary.step-head {
		margin-bottom: 10px;
	}
	summary.step-head h3 {
		display: inline;
	}
	.quote {
		font-family: var(--serif);
		font-size: 14px;
		color: var(--color-gray-500);
	}
	.tags {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}
	.tag {
		font-size: 12px;
		padding: 1px 8px;
		border-radius: 10px;
		border: 1px solid var(--color-gray-400);
		white-space: nowrap;
	}
	.tag.text {
		background: #d4f2dc;
		border-color: #6fbf85;
		color: #0f4d22;
	}
	.tag.pic {
		background: #dfeaff;
		border-color: #8fb0ea;
		color: #173a7a;
	}
	.tag.none {
		color: var(--color-gray-600);
	}
	.cols {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 16px;
		margin-bottom: 10px;
	}
	figure {
		margin: 0;
		min-width: 0;
	}
	figcaption {
		font-size: 12px;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: var(--color-gray-600);
		margin-bottom: 4px;
	}
	img {
		display: block;
		width: 100%;
		height: auto;
		border: 1px solid var(--color-gray-300);
		border-radius: 4px;
	}
	.detail {
		font-size: 14px;
		margin: 10px 0 0;
	}
	.detail.first {
		margin: 0 0 10px;
		max-width: 860px;
	}
	ul.detail {
		padding-left: 20px;
	}
	.song {
		font-weight: 700;
	}
	details {
		margin-top: 10px;
		font-size: 14px;
	}
	summary {
		cursor: pointer;
		margin-bottom: 6px;
	}
	del {
		background: #ffd9d4;
		color: #7a1d12;
	}
	ins {
		background: #d4f2dc;
		color: #0f4d22;
	}
	@media (max-width: 640px) {
		.cols {
			grid-template-columns: 1fr;
		}
	}
</style>

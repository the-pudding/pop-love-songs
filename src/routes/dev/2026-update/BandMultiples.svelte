<script>
	// One small panel per type: share of Top 10 weeks per period, 2024 release (gray, dashed, hollow) vs now (colour, solid, filled).
	import { darken, fmtPct, SHORT_PERIODS } from "./util.js";
	export let series = []; // [{code, before:[], after:[]}]
	export let types = [];
	export let periods = [];
	export let highlight = []; // [{type, period}] cells to shade
	export let columns = null; // force a column count
	export let height = 150;

	// Server-rendered only (no JavaScript), so each panel is a fixed-size viewBox scaled by CSS.
	export let panelW = 230;
	$: H = height;
	const m = { top: 10, right: 16, bottom: 22, left: 34 };
	$: yMax =
		Math.ceil(
			Math.max(...series.flatMap((s) => [...s.before, ...s.after])) / 10
		) * 10;
	$: ticks = Array.from({ length: yMax / 10 + 1 }, (_, i) => i * 10);
	$: innerW = panelW - m.left - m.right;
	$: x = (i) => m.left + (i * innerW) / (periods.length - 1);
	$: y = (v, yMax) => m.top + (H - m.top - m.bottom) * (1 - v / yMax);
	$: line = (vals, x, yMax) =>
		vals.map((v, i) => `${i ? "L" : "M"}${x(i)},${y(v, yMax)}`).join("");
	const typeOf = (code) => types.find((t) => t.code === code);
	const biggest = (s) => {
		let best = 0;
		s.after.forEach((v, i) => {
			if (Math.abs(v - s.before[i]) > Math.abs(s.after[best] - s.before[best]))
				best = i;
		});
		return best;
	};
</script>

<div class="legend" aria-hidden="true">
	<span
		><svg width="34" height="12"
			><line x1="2" x2="32" y1="6" y2="6" class="before-line" /><circle
				cx="17"
				cy="6"
				r="3.5"
				class="before-dot"
			/></svg
		> 2024 release (pudding.cool)</span
	>
	<span
		><svg width="34" height="12"
			><line
				x1="2"
				x2="32"
				y1="6"
				y2="6"
				stroke="#333"
				stroke-width="2"
			/><circle
				cx="17"
				cy="6"
				r="4"
				fill="#888"
				stroke="#333"
				stroke-width="1.5"
			/></svg
		> Now</span
	>
</div>
<div class="grid" class:single={columns === 1}>
	{#each series as s}
		{@const t = typeOf(s.code)}
		{@const dark = darken(t.color, 0.45)}
		{@const b = biggest(s)}
		<figure class="panel">
			<figcaption>
				<span
					class="swatch"
					style="background:{t.color}; border-color:{dark}"
				/>
				<strong>{t.name}</strong>
				<span class="sub"
					>Biggest change: {SHORT_PERIODS[b]}
					{fmtPct(s.before[b])} → {fmtPct(s.after[b])}</span
				>
			</figcaption>
			<svg
				class="chart"
				viewBox="0 0 {panelW} {H}"
				role="img"
				aria-label="{t.name}: share of Top 10 weeks by period, 2024 release then now. {periods
					.map(
						(p, i) => `${p}: ${fmtPct(s.before[i])} then ${fmtPct(s.after[i])}`
					)
					.join('; ')}"
			>
				{#each ticks as tk}
					<line
						x1={m.left}
						x2={panelW - m.right}
						y1={y(tk, yMax)}
						y2={y(tk, yMax)}
						class="grid-line"
					/>
					<text
						x={m.left - 5}
						y={y(tk, yMax)}
						dy="0.32em"
						text-anchor="end"
						class="tick">{tk}%</text
					>
				{/each}
				{#each periods as p, i}
					<text x={x(i)} y={H - 6} text-anchor="middle" class="tick"
						>{SHORT_PERIODS[i]}</text
					>
				{/each}
				{#each highlight.filter((h) => h.type === s.code) as h}
					{@const i = periods.indexOf(h.period)}
					<rect
						x={x(i) - 9}
						y={m.top - 4}
						width="18"
						height={H - m.top - m.bottom + 8}
						rx="4"
						class="hl"
					/>
				{/each}
				<path d={line(s.before, x, yMax)} class="before-line" fill="none" />
				<path
					d={line(s.after, x, yMax)}
					stroke={dark}
					stroke-width="2"
					fill="none"
					stroke-linejoin="round"
					stroke-linecap="round"
				/>
				{#each s.before as v, i}
					<circle cx={x(i)} cy={y(v, yMax)} r="3.5" class="before-dot" />
				{/each}
				{#each s.after as v, i}
					<circle
						cx={x(i)}
						cy={y(v, yMax)}
						r="4"
						fill={t.color}
						stroke={dark}
						stroke-width="1.5"
					/>
				{/each}
				{#each periods as p, i}
					<rect
						x={Math.max(m.left, x(i) - innerW / 12)}
						y={m.top}
						width={Math.min(x(i) + innerW / 12, panelW - m.right) -
							Math.max(m.left, x(i) - innerW / 12)}
						height={H - m.top - m.bottom}
						fill="transparent"
					>
						<title
							>{t.name}, {p}: {fmtPct(s.before[i])} in the 2024 release, {fmtPct(
								s.after[i]
							)} now</title
						>
					</rect>
				{/each}
			</svg>
		</figure>
	{/each}
</div>

<style>
	.legend {
		display: flex;
		gap: 20px;
		flex-wrap: wrap;
		font-family: var(--sans);
		font-size: 13px;
		margin: 4px 0 8px;
	}
	.legend span {
		display: inline-flex;
		align-items: center;
		gap: 6px;
	}
	.grid {
		display: grid;
		gap: 12px 16px;
		grid-template-columns: repeat(4, 1fr);
	}
	.grid.single {
		grid-template-columns: 1fr;
	}
	@media (max-width: 700px) {
		.grid:not(.single) {
			grid-template-columns: repeat(2, 1fr);
		}
	}
	.panel {
		margin: 0;
		min-width: 0;
	}
	figcaption {
		font-family: var(--sans);
		font-size: 13px;
		line-height: 1.3;
		min-height: 34px;
	}
	.sub {
		display: block;
		color: var(--color-gray-700);
		font-size: 12px;
	}
	.swatch {
		display: inline-block;
		width: 10px;
		height: 10px;
		border-radius: 2px;
		border: 1px solid;
		margin-right: 4px;
	}
	svg.chart {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}
	.grid-line {
		stroke: rgba(0, 0, 0, 0.1);
		stroke-width: 1;
	}
	.tick {
		font-family: var(--sans);
		font-size: 12px;
		fill: var(--color-gray-700);
	}
	.before-line {
		stroke: var(--color-gray-600);
		stroke-width: 1.5;
		stroke-dasharray: 4 3;
	}
	.before-dot {
		fill: var(--color-bg);
		stroke: var(--color-gray-600);
		stroke-width: 1.5;
	}
	.hl {
		fill: rgba(0, 0, 0, 0.06);
	}
</style>

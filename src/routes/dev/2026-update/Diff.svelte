<script>
	// Old and new wording side by side. Removed words are struck through on the left, added words underlined on the right.
	export let diff = [];
	export let beforeLabel = "2024 (pudding.cool)";
	export let afterLabel = "Now";
	const paras = (side) => {
		const out = [[]];
		diff.forEach(([op, t]) => {
			if ((side === "before" && op === "+") || (side === "after" && op === "-"))
				return;
			const bits = t.split(/\n\n/);
			bits.forEach((b, i) => {
				if (i > 0) out.push([]);
				if (b) out[out.length - 1].push([op, b]);
			});
		});
		return out.filter((p) => p.length);
	};
	$: before = paras("before");
	$: after = paras("after");
	$: unchanged = diff.every(([op]) => op === "=");
	$: emptyBefore = !diff.some(([op, t]) => op !== "+" && t.trim());
</script>

<div class="diff" class:unchanged>
	<div class="col">
		<div class="label">{beforeLabel}</div>
		{#if emptyBefore}
			<p class="none">(not in this version)</p>
		{:else}
			{#each before as p}
				<p>
					{#each p as [op, t]}{#if op === "-"}<del>{t}</del
							>{:else}{t}{/if}{/each}
				</p>
			{/each}
		{/if}
	</div>
	<div class="col">
		<div class="label">{afterLabel}</div>
		{#each after as p}
			<p>
				{#each p as [op, t]}{#if op === "+"}<ins>{t}</ins>{:else}{t}{/if}{/each}
			</p>
		{/each}
	</div>
</div>

<style>
	.diff {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 16px;
		font-family: var(--serif);
		font-size: 15px;
		line-height: 1.5;
	}
	.unchanged {
		color: var(--color-gray-500);
	}
	.col {
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.label {
		font-family: var(--sans);
		font-size: 12px;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: var(--color-gray-600);
		margin-bottom: 4px;
	}
	p {
		margin: 0 0 8px 0;
	}
	del {
		background: #ffd9d4;
		color: #7a1d12;
		text-decoration: line-through;
		text-decoration-thickness: 1.5px;
	}
	ins {
		background: #d4f2dc;
		color: #0f4d22;
		text-decoration: underline;
		text-decoration-thickness: 1.5px;
		text-underline-offset: 2px;
	}
	.none {
		color: var(--color-gray-600);
		font-style: italic;
	}
	@media (max-width: 640px) {
		.diff {
			grid-template-columns: 1fr;
			gap: 8px;
		}
	}
</style>

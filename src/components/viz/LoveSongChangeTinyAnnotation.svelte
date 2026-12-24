<script>
	import { currentStoryStep } from "$stores/storySteps";
	import viewport from "$stores/viewport";
	import { loveSongDecadeChangeAriaLabel } from "$data/data-utils";

	export let x = 0;
	export let y = 0;
	export let decade = "";
	export let percentage = 0;
	export let isLarge = false; // as big as the 1960s and 2020s labels

	const MIN_WIDTH_FOR_LARGE = 1040; // narrower, a large 2010s label runs into the 2020s one

	$: style = `top: ${y}px; left: ${x}px;`;
</script>

{#if !$viewport.isSmallish && !$currentStoryStep.isFinalComparisonStep}
	<li
		class="container"
		class:large={isLarge && $viewport.width >= MIN_WIDTH_FOR_LARGE}
		{style}
		aria-label={loveSongDecadeChangeAriaLabel(decade, percentage)}
	>
		<span aria-hidden="true">{percentage}%</span>
	</li>
{/if}

<style>
	.container {
		position: fixed;
		transform: translateY(-100%) translateX(-50%);

		font-family: var(--sans);
		font-size: 12px;

		list-style-type: none;
	}

	/* matches TotalLoveSongPercentageAnnotation */
	.large {
		font-size: 56px;
		font-weight: bold;
	}
</style>

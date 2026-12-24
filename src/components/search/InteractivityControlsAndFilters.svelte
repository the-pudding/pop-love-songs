<script>
	import { fade } from "svelte/transition";

	import SnakeBubbleToggle from "$components/search/SnakeBubbleToggle.svelte";
	import { MAX_DATE, MIN_DATE } from "$data/songs-data";
	import {
		bottomOfStoryText,
		getXPositionForYear,
		SEARCH_BAR_REGION_SLIDE_DURATION
	} from "$stores/canvasPosition";

	import { isEndingSandboxStep } from "$stores/storySteps";

	import PerformerSearchBar from "./PerformerSearchBar.svelte";
	import SongSearchBar from "./SongSearchBar.svelte";

	$: left = $getXPositionForYear(MIN_DATE);
	$: width = $getXPositionForYear(Math.floor(MAX_DATE)) - left;
	$: top = $bottomOfStoryText;

	// On the sandbox step, wait for the chart to slide out of the way. On other steps, it doesn't move.
	$: fadeInParams = $isEndingSandboxStep
		? { delay: SEARCH_BAR_REGION_SLIDE_DURATION, duration: 500 }
		: { duration: 0 };
</script>

<!-- Re-created when jumping between the sandbox and another step with search bars, so that the fade still plays -->
{#key $isEndingSandboxStep}
	<div
		class="wrapper"
		style={`left: ${left}px; top: ${top}px; width: ${width}px`}
		in:fade|global={fadeInParams}
	>
		<div class="search-bars-wrapper">
			<PerformerSearchBar />
			<SongSearchBar />
		</div>
		{#if $isEndingSandboxStep}
			<SnakeBubbleToggle />
		{/if}
	</div>
{/key}

<style>
	.wrapper {
		position: fixed;
		transform: translateY(-40%);

		display: flex;
		justify-content: space-between;
		z-index: 1000;
	}
	.search-bars-wrapper {
		display: flex;
		justify-content: space-between;
	}
</style>

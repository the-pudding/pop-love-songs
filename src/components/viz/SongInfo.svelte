<script>
	import { SONG_DATA_COLUMNS_ENUM } from "$data/data-constants.js";
	import {
		abbreviateYearForDisplay,
		formatPerformersForDisplay,
		formatSongTitleForDisplay,
		formatYearForDisplay,
		getArrayOfPerformers
	} from "$data/data-utils";
	import { textShadow } from "$utils/styling";
	import viewport from "$stores/viewport";
	import { playing } from "$stores/audio.js";
	import { currentStoryStep, isEndingSandboxStep } from "$stores/storySteps";

	import SongSnippetPlayer from "../audio/SongSnippetPlayer.svelte";
	import LoveSongTypePill from "$components/search/LoveSongTypePill.svelte";

	export let song;
	export let alternateTitle = "";
	export let noWrapTitle = false;
	export let audioFile = false;
	export let rightAlign = false;

	let playerFocused = false;

	// While one annotation's snippet plays, slightly dim all the others
	$: dimmed = !!$playing && (!audioFile || $playing.audioFile !== audioFile);

	$: displaySongName =
		alternateTitle ||
		formatSongTitleForDisplay(song[SONG_DATA_COLUMNS_ENUM.song]);
	$: rawYear = song[SONG_DATA_COLUMNS_ENUM.hot_100_debut_date_as_decimal];
	$: year = $viewport.isSmallish
		? abbreviateYearForDisplay(rawYear)
		: formatYearForDisplay(rawYear);
	$: performerNames = formatPerformersForDisplay(getArrayOfPerformers(song));

	$: weeksInTop10 = song[SONG_DATA_COLUMNS_ENUM.total_weeks_in_top_10];
	$: weeksLabel = `${weeksInTop10 === 1 ? "week" : "weeks"} in Top 10`;

	$: ariaLabel = `"${displaySongName}" by ${performerNames} (first appeared on the Hot 100 in ${Math.floor(rawYear)})${$currentStoryStep.showTotalWeeksInTop10InSongInfo ? `, ${weeksInTop10} ${weeksLabel}` : ""}`;
</script>

<!-- For more efficient screen reading UX, we hve the audio player (when it exists) provide the aria-label, rather than having to land first on the parent with the aria-label, then descend to the button -->
<div
	aria-label={audioFile ? "" : ariaLabel}
	class="song-info"
	style:opacity={dimmed ? 0.8 : 1}
>
	<div
		class="song-and-player-wrapper"
		style={`justify-content: ${rightAlign ? "end" : "start"};`}
	>
		{#if audioFile && !rightAlign}
			<SongSnippetPlayer
				bind:playerFocused
				{ariaLabel}
				songName={song[SONG_DATA_COLUMNS_ENUM.song]}
				year={song[SONG_DATA_COLUMNS_ENUM.hot_100_debut_date_as_decimal]}
				loveSongType={song[SONG_DATA_COLUMNS_ENUM.love_song_sub_type]}
				{audioFile}
			/>
		{/if}
		<div
			aria-hidden="true"
			class="song-title"
			style={`
			font-size: ${$viewport.isSmallish ? "16px" : "24px"}; 
			text-shadow: ${textShadow(2, 1)}; 
			${noWrapTitle ? "white-space: nowrap; " : ""} 
			margin-${rightAlign ? "right" : "left"}: ${audioFile ? 6 : 0}px;
		`}
		>
			{displaySongName}
		</div>
		{#if audioFile && rightAlign}
			<SongSnippetPlayer
				bind:playerFocused
				{ariaLabel}
				songName={song[SONG_DATA_COLUMNS_ENUM.song]}
				year={song[SONG_DATA_COLUMNS_ENUM.hot_100_debut_date_as_decimal]}
				loveSongType={song[SONG_DATA_COLUMNS_ENUM.love_song_sub_type]}
				{audioFile}
			/>
		{/if}
	</div>
	<div
		aria-hidden="true"
		class="performer"
		style={`font-size: ${$viewport.isSmallish ? "14px" : "16px"}; text-shadow: ${textShadow(1, 0.5)}; text-align: ${rightAlign ? "right" : "left"};`}
	>
		<span>{performerNames}</span> (<span class="year">{year}</span>)
	</div>
	{#if $isEndingSandboxStep}
		<div
			aria-hidden="true"
			class="love-song-type"
			style:justify-content={`${rightAlign ? "flex-end" : "flex-start"}`}
		>
			<LoveSongTypePill
				loveSongType={song[SONG_DATA_COLUMNS_ENUM.love_song_sub_type]}
			/>
		</div>
	{/if}
	{#if $currentStoryStep.showTotalWeeksInTop10InSongInfo}
		<div
			aria-hidden="true"
			class="weeks-in-top-10"
			style={`text-shadow: ${textShadow(1, 0.5)}; text-align: ${rightAlign ? "right" : "left"};`}
		>
			<b>{weeksInTop10}</b>
			{weeksLabel}
		</div>
	{/if}
</div>

<style>
	div {
		font-family: var(--sans);
	}

	.song-info {
		transition: opacity 600ms ease;
	}

	.song-and-player-wrapper {
		display: flex;
		flex-wrap: nowrap;
		align-items: center;
	}

	.song-title {
		display: inline-block;
		font-weight: bold;
		text-transform: uppercase;
		max-width: 45vw;
	}

	.year,
	.performer,
	.weeks-in-top-10 {
		font-weight: 400;
	}

	.performer {
		white-space: nowrap;
	}

	.love-song-type {
		display: flex;
	}
</style>

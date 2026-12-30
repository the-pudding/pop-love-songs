<script>
	import { playing, playbackProgress } from "$stores/audio.js";
	import {
		accessiblyContrastingColorMap,
		loveSongTypeColorMap
	} from "$stores/colorMap";

	import PlayAndPauseButton from "./PlayAndPauseButton.svelte";

	export let ariaLabel;
	export let songName;
	export let year;
	export let loveSongType;
	export let audioFile;
	export let playerFocused;

	$: backgroundColor = $accessiblyContrastingColorMap[loveSongType];
	$: fillColor = $loveSongTypeColorMap[loveSongType];

	$: playingMe = $playing && $playing.audioFile === audioFile;

	$: ariaLabelWithAudioInstructions = playingMe
		? "Pause"
		: `Play sample of ${ariaLabel}`;

	// Progress border: a rounded-rect path starting at 12 o'clock, running clockwise
	const STROKE = 4;
	const GAP = 0; // space between button edge and progress border
	let buttonWidth = 0;
	let buttonHeight = 0;
	$: outset = GAP + STROKE / 2;
	$: w = buttonWidth + 2 * outset;
	$: h = buttonHeight + 2 * outset;
	// match the button's 20% border-radius, grown by the outset so the border hugs the corners
	$: r = Math.min(buttonWidth, buttonHeight) * 0.2 + outset;
	$: progressPath = `M ${w / 2} 0 H ${w - r} A ${r} ${r} 0 0 1 ${w} ${r} V ${h - r} A ${r} ${r} 0 0 1 ${w - r} ${h} H ${r} A ${r} ${r} 0 0 1 0 ${h - r} V ${r} A ${r} ${r} 0 0 1 ${r} 0 Z`;

	const onClick = () => {
		if (playingMe) {
			$playing = undefined;
		} else {
			$playing = { audioFile, songName, year };
		}
	};
</script>

<button
	bind:clientWidth={buttonWidth}
	bind:clientHeight={buttonHeight}
	aria-label={ariaLabelWithAudioInstructions}
	on:focus={() => (playerFocused = true)}
	on:blur={() => (playerFocused = false)}
	on:click={onClick}
	style:background={backgroundColor}
>
	<PlayAndPauseButton {fillColor} showPauseIcon={playingMe} />
	{#if playingMe && buttonWidth}
		<svg
			aria-hidden="true"
			class="progress-border"
			width={w}
			height={h}
			style:left={`${-outset}px`}
			style:top={`${-outset}px`}
		>
			<!-- Unfilled track, which the progress path fills in. Dark, so it stays visible over the pale bubbles -->
			<path
				class="track"
				d={progressPath}
				fill="none"
				stroke={backgroundColor}
				stroke-width={STROKE}
			/>
			<path
				d={progressPath}
				pathLength="1"
				fill="none"
				stroke={fillColor}
				stroke-width={STROKE}
				stroke-dasharray={`${$playbackProgress} 1`}
			/>
		</svg>
	{/if}
</button>

<style>
	button {
		padding: 4px; /* override Pudding default */
		border-radius: 20%;
		box-shadow: 2px 2px 4px gray;
		transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.575);

		pointer-events: all;
		cursor: pointer;
		position: relative;
	}

	.progress-border {
		position: absolute;
		overflow: visible;
		pointer-events: none;
	}

	.track {
		stroke-opacity: 0.4;
	}

	button:hover {
		transform: scale(1.1);
	}
</style>

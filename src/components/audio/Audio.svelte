<script>
	import _ from "lodash";
	import { base } from "$app/paths";
	import { onDestroy, onMount, tick } from "svelte";
	import { currentStoryStep } from "$stores/storySteps";
	import { showAnnotations } from "$stores/searchAndFilter";
	import { playbackProgress } from "$stores/audio.js";

	export let audioFile;
	export let onComplete;

	let audioEl;
	let loaded = false;
	let paused;
	let rafId;

	// Track playback progress every frame (timeupdate fires too infrequently for a smooth progress border)
	const trackProgress = () => {
		if (audioEl && audioEl.duration) {
			playbackProgress.set(audioEl.currentTime / audioEl.duration);
		}
		rafId = requestAnimationFrame(trackProgress);
	};
	const startTrackingProgress = () => {
		cancelAnimationFrame(rafId);
		playbackProgress.set(0);
		rafId = requestAnimationFrame(trackProgress);
	};
	const stopTrackingProgress = () => {
		cancelAnimationFrame(rafId);
		playbackProgress.set(0);
	};

	const play = () => {
		if (!audioEl || !audioFile) return;
		audioEl.currentTime = 0;
		audioEl.volume = 0.4; // at Matt's suggestion: "THINK OF THE EARS! SAVE THE EARS!"

		audioEl.play();
		startTrackingProgress();
	};
	const pause = () => {
		if (!audioEl || paused) return;
		audioEl.pause();
		stopTrackingProgress();
		onComplete();
	};

	const updateSource = () => {
		loaded = false;
		stopTrackingProgress(); // so a new song doesn't start with the last one's progress
		const src = `${base}/assets/audio/${audioFile}.mp3`;
		audioEl.src = src;
		audioEl.load();
	};
	const onVisibilityChange = () => {
		const hidden = document.hidden;
		if (hidden && paused === false) pause();
		else if (!hidden) play();
	};
	const setupEvents = () => {
		audioEl.addEventListener("canplay", () => {
			if (!loaded) {
				loaded = true;
				play();
			}
		});
		document.addEventListener("visibilitychange", onVisibilityChange);
		audioEl.addEventListener("ended", () => {
			paused = true;
			stopTrackingProgress();
			onComplete();
		});
	};

	$: if (audioFile) updateSource();
	$: if (!audioFile) pause();

	$: $currentStoryStep, $showAnnotations, pause();

	onMount(async () => {
		await tick();
		setupEvents();
		// preloading, if needed
		// await loadAudio(`assets/vocals/whitney-houston_super-bowl_1991.mp3`);
	});

	onDestroy(
		() =>
			typeof cancelAnimationFrame !== "undefined" && cancelAnimationFrame(rafId)
	);
</script>

<audio bind:this={audioEl} bind:paused muted={false} />

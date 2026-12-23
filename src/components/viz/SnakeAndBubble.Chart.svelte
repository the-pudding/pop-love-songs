<script>
	import { onMount } from "svelte";
	import { tweened } from "svelte/motion";
	import { cubicInOut } from "svelte/easing";

	import { forceSimulation, forceX, forceY, forceCollide } from "d3";

	import XAxis from "./XAxis.svelte";
	import LoveSongTypeLabels from "./LoveSongTypeLabels.svelte";
	import LoveSongChangeAnnotation from "./LoveSongChangeAnnotation.svelte";
	import LoveSongsChangeSnakeOutline from "./LoveSongsChangeSnakeOutline.svelte";

	import viewport from "$stores/viewport.js";
	import { songIsSelected, songIsVisible } from "$stores/dataDerivations";
	import hoveredSongInfo from "$stores/hoveredSongInfo.js";

	import songsData from "$data/songs-data.js";
	import variables from "$data/variables.json";
	import {
		BUBBLE_BORDER_THICKNESS,
		getInvisibleFillFromSongIndex,
		getSongIndexFromMouseLocation
	} from "./viz-utils";

	import mq from "$stores/mq";
	import { simulationStore } from "$stores/simulation";
	import { DEFAULT_Y_ENTRANCE_POSITION } from "$stores/forcePositionOptions-helper";
	import {
		songRadius,
		xForcePosition,
		yForcePosition
	} from "$stores/visualEncodings";
	import { rgbaArrayToString, snakeFill, songColor } from "$stores/colorMap";
	import {
		svgPathGenerator,
		svgCoordsForLoveSongTypes
	} from "$stores/aggregateSnakeChartPositions";
	import { svgCoordsForSnakeChartOutline } from "$stores/snakeChartOutlineGenerator";
	import {
		currentStoryStep,
		preventBubbleRestartBecauseTheUserIsMerelySearching
	} from "$stores/storySteps";
	import {
		showAggregateSnakeChart,
		showAnnotations
	} from "$stores/searchAndFilter";
	import { songInAnnotations } from "$data/data-utils";

	// Initiate mutable simulation, give bubbles an initial position
	const forceSimulationData = songsData.map((songObject, songIndex) => ({
		...songObject,

		x: $xForcePosition[songIndex],
		y: $yForcePosition[songIndex]
	}));

	let canvas;
	let context;
	let invisibleCanvas;
	let invisibleContext;

	let simulation;

	// To look good on high-res (eg retina) displays, we want to increase the pixel density of the canvas. Makes all screens crisper, honestly.
	const PIXEL_SCALE = 2;
	const updateVisibleAndInvisibleCanvases = () => {
		if (!context || !canvas) return;

		// clear the canvas
		invisibleContext.clearRect(0, 0, canvas.width, canvas.height);
		context.clearRect(0, 0, canvas.width, canvas.height);

		// Draw the circles
		let annotatedSongsToRedrawOnTop = [];
		const drawSongCircle = ({ song, x, y }, songIndex) => {
			const isSelected = $songIsSelected[songIndex];
			const isVisible = $songIsVisible[songIndex];
			const circle = new Path2D();
			// border extends into & out of the edge, so divide it in half and add it to the radius, for visual consistency
			const isAnnotation = songInAnnotations(
				song,
				$currentStoryStep.visualEncodings.songAnnotations
			);
			const radius =
				$songRadius[songIndex] +
				(isAnnotation ? BUBBLE_BORDER_THICKNESS / 2 : 0);
			const displayRadius = isVisible ? radius : 0;
			circle.arc(x, y, displayRadius, 0, 2 * Math.PI);

			// Only selected elements can be hovered
			if (isSelected) {
				invisibleContext.fillStyle = getInvisibleFillFromSongIndex(songIndex);
				invisibleContext.fill(circle);
			}
			// Blend between unselected & selected colors so (de)selection fades rather than snaps
			const selectedWeight =
				$tweenedSelectedWeight[songIndex] ?? (isSelected ? 1 : 0);
			const selectedColor = $songColor.getColor(song, true, $tweenedSongColor);
			const unselectedColor = $songColor.getColor(
				song,
				false,
				$tweenedSongColor
			);
			context.fillStyle = rgbaArrayToString(
				selectedColor.map(
					(value, i) =>
						unselectedColor[i] + (value - unselectedColor[i]) * selectedWeight
				)
			);
			context.fill(circle);

			// Draw a border around annotated songs
			const needsABorder = isSelected && isVisible;
			if (needsABorder) {
				const requiresDarkBorderForAccessibility =
					isSelected &&
					isVisible &&
					$currentStoryStep.visualEncodings.useHeavierSongBorders;
				if (requiresDarkBorderForAccessibility) {
					context.strokeStyle = `rgba(51, 51, 51, ${$tweenedDarkBorderOpacity})`; // chosen cuz it's the lightest still accessible contrast with serenade's color
					context.lineWidth = 0.5;
					context.stroke(circle);
				} else if (isSelected && isVisible) {
					context.strokeStyle = "white";
					context.lineWidth = 0.2;
					context.stroke(circle);
				}
			}

			if (isAnnotation && $showAnnotations) {
				annotatedSongsToRedrawOnTop.push([{ song, x, y }, songIndex]);
			}
		};

		forceSimulationData.forEach(drawSongCircle);
		annotatedSongsToRedrawOnTop.forEach((args) => drawSongCircle(...args));
	};

	const handleSongHovered = (selectedSong, songIndex, offsetX, offsetY) => {
		if (selectedSong && $simulationStore) {
			const nodes = $simulationStore.nodes();
			const { x, y } = nodes[songIndex];
			$hoveredSongInfo = {
				song: selectedSong,
				x: offsetX,
				y: offsetY,
				circleX: x,
				circleY: y,
				circleRadius: $songRadius[songIndex]
			};
		} else if ($hoveredSongInfo.song) {
			// no need to trigger reactive update by writing to the store unless there is a song to overwrite
			$hoveredSongInfo = {};
		}
	};

	const handleMouseMove = (e) => {
		// Tapping to see song info is not allowed on mobile
		if ($showAggregateSnakeChart || !$mq.desktop) return;
		const { offsetX, offsetY } = e;
		// Multiply by PIXEL_SCALE to translate mouse position into the scaled up canvas pixel universe
		const songIndex = getSongIndexFromMouseLocation(
			invisibleContext,
			offsetX * PIXEL_SCALE,
			offsetY * PIXEL_SCALE
		);
		const selectedSong =
			$songIsSelected[songIndex] &&
			$songIsVisible[songIndex] &&
			forceSimulationData[songIndex]?.song;
		handleSongHovered(selectedSong, songIndex, offsetX, offsetY);
	};

	const clearTooltip = () => ($hoveredSongInfo = {});

	const resizeCanvases = () => {
		if (!canvas) return;
		canvas.width = $viewport.width * PIXEL_SCALE;
		canvas.height = $viewport.height * PIXEL_SCALE;
		invisibleCanvas.width = $viewport.width * PIXEL_SCALE;
		invisibleCanvas.height = $viewport.height * PIXEL_SCALE;

		invisibleContext.scale(PIXEL_SCALE, PIXEL_SCALE);
		context.scale(PIXEL_SCALE, PIXEL_SCALE);
	};

	// Only re-apply forces / restart when the layout targets actually change. Restarting a settled
	// simulation with identical targets still causes a subtle "bounce" (forces vs. collision re-equilibrating).
	let lastLayoutSignature = null;
	// Object.is (not ===) so NaN targets (eg hidden songs) compare equal, otherwise every unrelated store update restarts the sim
	const arraysEqual = (a, b) =>
		a.length === b.length && a.every((v, i) => Object.is(v, b[i]));
	const getLayoutSignature = () => ({
		x: $xForcePosition,
		y: $yForcePosition,
		radius: forceSimulationData.map((_, i) =>
			$songIsVisible[i] ? $songRadius[i] : 0
		),
		forceXStrength: $currentStoryStep.visualEncodings.forceXStrength,
		forceYStrength: $currentStoryStep.visualEncodings.forceYStrength,
		width: $viewport.width,
		height: $viewport.height
	});
	const layoutChanged = () => {
		const next = getLayoutSignature();
		const prev = lastLayoutSignature;
		const changed =
			!prev ||
			next.forceXStrength !== prev.forceXStrength ||
			next.forceYStrength !== prev.forceYStrength ||
			next.width !== prev.width ||
			next.height !== prev.height ||
			!arraysEqual(next.x, prev.x) ||
			!arraysEqual(next.y, prev.y) ||
			!arraysEqual(next.radius, prev.radius);
		if (changed) lastLayoutSignature = next;
		return changed;
	};

	const updateSimulationProperties = () => {
		if (!simulation) return;
		simulation
			.force(
				"x",
				forceX()
					.x((_, songIndex) => $xForcePosition[songIndex])
					.strength($currentStoryStep.visualEncodings.forceXStrength)
			)
			.force(
				"y",
				forceY()
					.y(
						(_, songIndex) =>
							$yForcePosition[songIndex] || DEFAULT_Y_ENTRANCE_POSITION
					)
					.strength(() => $currentStoryStep.visualEncodings.forceYStrength)
			)
			.force(
				"collide",
				forceCollide()
					.radius(({ radius }, songIndex) =>
						$songIsVisible[songIndex] ? $songRadius[songIndex] + 0.5 : 0
					)
					.strength(0.5)
			)
			.velocityDecay(0.3) // think of it like "friction": lower values help things slide smoother, but too much causes a sort of "bounce" effect as it oscillates towards the force center
			.alpha(0.06);
	};

	const restartSimulation = () => {
		if (!simulation) return;
		if (!$preventBubbleRestartBecauseTheUserIsMerelySearching) {
			simulation.restart();
		}
	};

	const updateAndRestartIfLayoutChanged = () => {
		if (!simulation || !layoutChanged()) return;
		updateSimulationProperties();
		restartSimulation();
	};

	$: $xForcePosition,
		$yForcePosition,
		$songRadius,
		$songIsVisible,
		$currentStoryStep,
		$viewport.width,
		$viewport.height,
		updateAndRestartIfLayoutChanged();

	$: $viewport.width, $viewport.height, resizeCanvases();
	// Fade songs in/out of the "selected" state (eg when an annotation's audio snippet is played)
	const SELECTION_FADE_DURATION = 900;
	const tweenedSelectedWeight = tweened(
		$songIsSelected.map((isSelected) => (isSelected ? 1 : 0)),
		{
			duration: SELECTION_FADE_DURATION,
			easing: cubicInOut
		}
	);
	$: tweenedSelectedWeight.set(
		$songIsSelected.map((isSelected) => (isSelected ? 1 : 0))
	);

	$: $viewport.width,
		$viewport.height,
		$songIsSelected,
		$tweenedSongColor,
		$tweenedSelectedWeight,
		updateVisibleAndInvisibleCanvases();

	onMount(() => {
		invisibleContext = invisibleCanvas.getContext("2d", {
			alpha: false,
			willReadFrequently: true
		});
		context = canvas.getContext("2d");

		simulation = forceSimulation(forceSimulationData).on("tick", () => {
			updateVisibleAndInvisibleCanvases();
			simulationStore.set(simulation);
		});

		resizeCanvases();
		updateVisibleAndInvisibleCanvases();
		layoutChanged(); // record the initial layout signature
		updateSimulationProperties();
	});

	// Transition opacity between charts
	const aggregateSnakeChartOpacity = tweened(0, {
		duration: variables.chart["transition-opacity-duration"],
		easing: cubicInOut
	});

	const SLOW_FACTOR = 1.4; // by slightly slowing this fade in/out, you can more clearly see the charts morphing into each other
	const bubbleChartOpacity = tweened(1, {
		duration: variables.chart["transition-opacity-duration"] * SLOW_FACTOR,
		easing: cubicInOut
	});

	const tweenedCoords = tweened($svgCoordsForLoveSongTypes, {
		duration: variables.chart["transition-opacity-duration"],
		easing: cubicInOut
	});

	const tweenedSnakeFill = tweened($snakeFill, {
		duration: variables.chart["transition-opacity-duration"],
		easing: cubicInOut
	});

	// Transition color
	const tweenedSongColor = tweened($songColor.songColorArrayToInterpolate, {
		duration: variables.chart["transition-opacity-duration"],
		easing: cubicInOut
	});

	$: {
		tweenedCoords.set($svgCoordsForLoveSongTypes);
		tweenedSnakeFill.set($snakeFill);
		tweenedSongColor.set($songColor.songColorArrayToInterpolate);
		if ($showAggregateSnakeChart) {
			aggregateSnakeChartOpacity.set(1);
			bubbleChartOpacity.set(0);
		} else {
			aggregateSnakeChartOpacity.set(0);
			bubbleChartOpacity.set(1);
		}
	}

	const tweenedDarkBorderOpacity = tweened(0, {
		duration: variables.chart["transition-opacity-duration"],
		delay: variables.chart["transition-opacity-duration"],
		easing: cubicInOut
	});

	$: {
		if ($currentStoryStep.visualEncodings.useHeavierSongBorders) {
			tweenedDarkBorderOpacity.set(1);
		} else {
			tweenedDarkBorderOpacity.set(0);
		}
	}
</script>

{#if $currentStoryStep.showXAxis}
	<XAxis />
{/if}

<svg
	height={$viewport.height}
	width={$viewport.width}
	style="opacity: {$aggregateSnakeChartOpacity}"
>
	{#each $tweenedCoords as { loveSongType, svgCoords }}
		<path
			d={$svgPathGenerator(svgCoords)}
			fill={rgbaArrayToString($tweenedSnakeFill[loveSongType])}
		/>
	{/each}
	<!-- Outline of all love songs -->
	{#if $currentStoryStep.showLoveSongChange}
		<LoveSongsChangeSnakeOutline
			d={$svgPathGenerator($svgCoordsForSnakeChartOutline)}
		/>
	{/if}
</svg>

<canvas
	aria-hidden="true"
	id="visible"
	style={`width: ${$viewport.width}px; height: ${$viewport.height}px;`}
	style:opacity={$bubbleChartOpacity}
	bind:this={canvas}
	on:mousemove={handleMouseMove}
	on:mouseleave={clearTooltip}
/>
<canvas
	aria-hidden="true"
	id="invisible"
	style={`width: ${$viewport.width}px; height: ${$viewport.height}px;`}
	bind:this={invisibleCanvas}
/>

<LoveSongChangeAnnotation tweenedCoords={$tweenedCoords} />

<LoveSongTypeLabels tweenedCoords={$tweenedCoords} />

<style>
	canvas {
		position: absolute;
		top: 0;
		left: 0;
	}
	#invisible {
		visibility: hidden;
	}
	svg {
		position: fixed;
		top: 0;
		left: 0;
	}
</style>

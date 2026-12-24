import { derived, readable } from "svelte/store";
import { tweened } from "svelte/motion";
import { cubicInOut } from "svelte/easing";

import { scaleLinear } from "d3";
import seedrandom from "seedrandom";

import mq from "./mq";

import {
	currentStoryStep,
	isEndingSandboxStep,
	showSearchBars
} from "./storySteps";
import viewport from "./viewport";
import {
	getXPositionFromTime,
	getYPercentageForSong,
	getYPositionInSnakeChart
} from "./forcePositionOptions-helper";

import {
	songInAnnotations,
	songInManuallySetPositions
} from "$data/data-utils";
import { SONG_DATA_COLUMNS_ENUM } from "$data/data-constants";
import { MAX_DATE, MIN_DATE } from "$data/songs-data";
import variables from "$data/variables.json";

const STORY_STEP_CONTROLLER_TOP_PADDING = 100;

const Y_MARGIN_SCREEN_PERCENTAGE = 0.05;
export const baseYTopMargin = derived(
	[viewport],
	([$viewport]) => $viewport.height * Y_MARGIN_SCREEN_PERCENTAGE
);
const yMarginBottom = derived(
	[baseYTopMargin],
	([$baseYTopMargin]) => $baseYTopMargin * 1.2 // needs a little extra space
);
export const bottomOfStoryText = derived(
	[baseYTopMargin],
	([$baseYTopMargin]) => $baseYTopMargin + STORY_STEP_CONTROLLER_TOP_PADDING
);
const HEIGHT_FOR_SEARCH_BAR_REGION = 70;
export const SEARCH_BAR_REGION_SLIDE_DURATION =
	variables.chart["transition-opacity-duration"];
const restingSearchBarRegionHeight = derived(
	[isEndingSandboxStep, showSearchBars],
	([$isEndingSandboxStep, $showSearchBars]) =>
		$isEndingSandboxStep && $showSearchBars ? HEIGHT_FOR_SEARCH_BAR_REGION : 0
);
// The chart slides down to make room for the search bars (and back up), rather than jumping
const searchBarRegionHeight = readable(0, (set) => {
	// No initial value, so the first one is applied immediately, without a slide
	const height = tweened(undefined, {
		duration: SEARCH_BAR_REGION_SLIDE_DURATION,
		easing: cubicInOut
	});
	const unsubscribeResting = restingSearchBarRegionHeight.subscribe(
		($restingHeight) => height.set($restingHeight)
	);
	const unsubscribeHeight = height.subscribe(set);
	return () => {
		unsubscribeResting();
		unsubscribeHeight();
	};
});
export const chartIsSliding = derived(
	[searchBarRegionHeight, restingSearchBarRegionHeight],
	([$searchBarRegionHeight, $restingSearchBarRegionHeight]) =>
		$searchBarRegionHeight !== $restingSearchBarRegionHeight
);
const yMarginTop = derived(
	[baseYTopMargin, searchBarRegionHeight],
	([$baseYTopMargin, $searchBarRegionHeight]) =>
		$baseYTopMargin + $searchBarRegionHeight
);
const restingYMarginTop = derived(
	[baseYTopMargin, restingSearchBarRegionHeight],
	([$baseYTopMargin, $restingSearchBarRegionHeight]) =>
		$baseYTopMargin + $restingSearchBarRegionHeight
);
const X_MARGIN = 48; // This margin must accommodate the left/right nav arrows (Tap element)
const X_MARGIN_MOBILE = {
	left: 42, // For some reason, the viz seems to extend slightly further on the left side, so this gives it space (ie to avoid an iPhone camera occluding it)
	right: 40
};
// Separate from the y margins, so that x positions aren't recalculated on every frame of the slide
const xMargins = derived([mq], ([$mq]) => ({
	right: $mq.desktop ? X_MARGIN : X_MARGIN_MOBILE.right,
	left: $mq.desktop ? X_MARGIN : X_MARGIN_MOBILE.left
}));
export const margins = derived(
	[yMarginTop, yMarginBottom, xMargins],
	([$yMarginTop, $yMarginBottom, $xMargins]) => ({
		top: $yMarginTop,
		bottom: $yMarginBottom,
		...$xMargins
	})
);

const xScaleSansRange = scaleLinear().domain([MIN_DATE, MAX_DATE]);
const xScaleJustAddRange = (canvasWidth, $margins) =>
	xScaleSansRange.range([$margins.left, canvasWidth - $margins.right]);

export const getXPositionForYear = derived(
	[viewport, xMargins],
	([$viewport, $xMargins]) => {
		return (year) =>
			Math.round(xScaleJustAddRange($viewport.width, $xMargins)(year)); // Rounding is good for Canvas performance
	}
);

export const calculateXForcePosition = derived(
	[viewport, currentStoryStep, getXPositionForYear],
	([$viewport, $currentStoryStep, $getXPositionForYear]) => {
		const { width } = $viewport;
		const { calculateXForcePosition } = $currentStoryStep.visualEncodings;
		// In this case, we need a store, which we aren't able to provide in the storySteps file, so we just inject it here
		if (calculateXForcePosition === getXPositionFromTime) {
			return ({ song }) =>
				$getXPositionForYear(
					song[SONG_DATA_COLUMNS_ENUM.hot_100_debut_date_as_decimal]
				);
		}
		return ({ song }, index) =>
			calculateXForcePosition(song, width, undefined, index);
	}
);
const createGetYPositionForPercentage =
	([$viewport, $yMarginTop, $yMarginBottom]) =>
	(percentage) => {
		const yStart = $yMarginTop + STORY_STEP_CONTROLLER_TOP_PADDING;
		const yRange =
			$viewport.height -
			STORY_STEP_CONTROLLER_TOP_PADDING -
			$yMarginTop -
			$yMarginBottom;
		return yStart + percentage * yRange;
	};
// Updates on every frame while the chart slides
export const getYPositionForPercentage = derived(
	[viewport, yMarginTop, yMarginBottom],
	createGetYPositionForPercentage
);
// Where the chart ends up after sliding: for anything that animates itself there (the bubbles' forces, CSS transitions)
export const getRestingYPositionForPercentage = derived(
	[viewport, restingYMarginTop, yMarginBottom],
	createGetYPositionForPercentage
);

const __getYPositionInSnakeChart = (
	song,
	canvasHeight,
	$loveSongsLabeledByTimeRegionPercentageForPosition,
	songIndex,
	songAnnotations,
	manuallySetPositions,
	// we passed this in:
	$getYPositionForPercentage
) => {
	const annotatedSong = songInAnnotations(song, songAnnotations);
	const manuallySetSong = songInManuallySetPositions(
		song,
		manuallySetPositions
	);
	const yPercent =
		(annotatedSong && annotatedSong.yPercent) ||
		(manuallySetSong && manuallySetSong.yPercent);
	if (!!yPercent || yPercent === 0) {
		return $getYPositionForPercentage(yPercent);
	}

	const { y0, y1 } =
		getYPercentageForSong(
			song,
			$loveSongsLabeledByTimeRegionPercentageForPosition
		) || {};

	const base = y1;
	// While positions appear random to the unsuspecting user, by using each song's index as its own random seed, we effectively create
	// a "database" of sorts that will always return the same "randomized" position for each song, without having to send/store 5000+ positions
	const randomPositionWithinBand = seedrandom(songIndex)() * (y0 - y1);
	return $getYPositionForPercentage(base + randomPositionWithinBand);
};

export const calculateYForcePosition = derived(
	[currentStoryStep, getRestingYPositionForPercentage],
	([$currentStoryStep, $getRestingYPositionForPercentage]) => {
		const { calculateYForcePosition } = $currentStoryStep.visualEncodings;

		if (calculateYForcePosition === getYPositionInSnakeChart) {
			return (...args) =>
				__getYPositionInSnakeChart(...args, $getRestingYPositionForPercentage);
		}

		return calculateYForcePosition;
	}
);

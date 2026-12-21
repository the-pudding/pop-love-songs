import { writable } from "svelte/store";

export const playing = writable(undefined);

// 0 → 1 playback progress of the currently playing snippet (drives the play button's progress border)
export const playbackProgress = writable(0);

# Is the Love Song Dying?

The code behind [Is the Love Song Dying?](https://pudding.cool/2024/11/love-songs), a visual essay for
[The Pudding](https://pudding.cool) by David Mora and Michelle Jia. It sorts every Billboard Top 10 hit since 1958 into
seven types of love song, or none.

- **First release (November 2024):** songs through September 2023, labeled by hand and with GPT-4o.
- **December 2026 update:** 5,306 songs through the chart of December 19, 2026, all relabeled with Claude Sonnet 5.5.

## Where things are

| What | Where |
|---|---|
| All text, including captions and methods | `src/data/copy.js` (the first release used a Google Doc; its link is in that file) |
| Song data | `src/data/pop-love-songs-data.json` |
| Date range of the chart | `MIN_DATE` and `MAX_DATE` in `src/data/songs-data.js` |
| Steps of the story: order, filters, example songs | `src/stores/storySteps.js` |
| Love song types, their codes and colors | `src/data/data-constants.js` |
| Share of love songs per decade | `src/stores/aggregateSnakeChartPositions.js` |
| Audio clips of example songs | `static/assets/audio` |
| Labeling prompt, 2026 update | [Claude prompt](Claude%20prompt%20used%20to%20label%20love%20song%20types.md) |
| Labeling prompt, first release | [GPT prompt](GPT%20prompt%20used%20to%20label%20love%20song%20types.md) |

### Song data format

One row per song, in order of date:

```json
["Elvis Presley|The Jordanaires|", "Hard Headed Woman", 1958.59, 3, 2]
```

Performers (each followed by `|`), title, date the song entered the Top 10 (as a decimal year), love song type (0 is a
non-love song, see `LOVE_SONG_TYPE_CONSTANTS`), and total weeks in the Top 10.

### Updating the data

The file is generated in a separate, private repo (`love-song-labels`, with `make piece`), not edited by hand. After
replacing it, update `MAX_DATE`, then check the numbers quoted in `src/data/copy.js` against the chart.

## Setup

```bash
npm install
```

## Development

```bash
npm run dev
```

Change the script in `package.json` to `"dev": "svelte-kit dev --host"` to test on your local network on a different device.

## Deploy

```bash
npm run build
```

This generates a directory called `build` with the statically rendered app.

A shortcut for github pages:

```bash
make github
```

Deploying to Pudding AWS:

```bash
make pudding
```

## Style

There are a few stylesheets included by default in `src/styles`. Refer to them in `app.css`, the place for applying global styles.

For variable parity in both CSS and JS, modify files in the `properties` folder using the [Style Dictionary](https://amzn.github.io/style-dictionary/) API.

Run `npm run style` to regenerate the style dictionary.

#### Some css utility classes in reset.css

- `.sr-only`: makes content invisible available for screen reader
- `.text-outline`: adds a psuedo stroke to text element

### Custom Fonts

For locally hosted fonts, simply add the font to the `static/assets` folder and include a reference in `src/styles/font.css`, making sure the url starts with `"assets/..."`.

## About the template

This piece is built on The Pudding's [svelte-starter](https://github.com/the-pudding/svelte-starter), a
[SvelteKit](https://kit.svelte.dev/) template. The rest of this file describes what came with it.

_Do not use or reproduce The Pudding logos or fonts without written permission._

## Structural Overview

### Pages

The `src/routes` directory contains pages for your app. For a single-page app (most cases) you don't have to modify anything in here. `+page.svelte` represents the root page, think of it as the `index.html` file. It is prepopulated with a few things like metadata and font preloading. It also includes a reference to a blank slate component `src/components/Index.svelte`. This is the file you want to really start in for your app.

### Embedding Data

For smaller datasets, it is often great to embed the data into the HTML file. If you want to use data as-is, you can use normal import syntax (e.g., `import data from "$data/file.csv"`). If you are working with data but you want to preserve the original or clean/parse just what you need to use in the browser to optimize the front-end payload, you can load it via `+page.server.js`, do some work on it, and return just what you need. This is passed automatically to `+page.svelte` and accessible in any component with `getContext("data")`.

## Pre-loaded helpers

### Components

Located in `src/components`.

```js
// Usage
import Example from "$components/Example.svelte";
```

- `Footer.svelte`: Pudding recirculation and social links.
- `Header.svelte`: Pudding masthead.

### Helper Components

Located in `src/components/helpers`.

```js
// Usage
import Example from "$components/helpers/Example.svelte";
```

- `ButtonSet.svelte`: Accessible button group inputs.
- `Chunk.svelte`: Split text into smaller dom element chunks.
- `Countdown.svelte`: Countdown timer text.
- `Figure.svelte`: A barebones chart figure component to handle slots.
- `MotionToggle.svelte`: A toggle button to enable/disable front-end user motion preference.
- `Range.svelte`: Customizable range slider.
- `Scrolly.svelte`: Scrollytelling.
- `SortTable.svelte`: Sortable semantic table with customizable props.
- `Slider.svelte (and Slider.Slide.svelte)`: A slider widget, especially useful for swipe/slide stories.
- `Tap.svelte`: Edge-of-screen tapping library, designed to integrate with slider.
- `Tip.svelte`: Button that links to Strip payment link.
- `Toggle.svelte`: Accessible toggle inputs.
- `WIP.svelte`: A sticky banner saying this project is a WIP.

### Layercake Chart Components

Starter templates for various chart types to be used with [LayerCake](https://layercake.graphics/). Located in `src/components/layercake`.

```js
// Usage
import Example from "$components/layercake/Example.svelte";
```

### Actions

Located in `src/actions`.

```js
// Usage
import example from "$actions/action.js";
```

- `canTab.js`: enable/disable tabbing on child elements.
- `checkOverlap.js`: Label overlapping detection. Loops through selection of nodes and adds a class to the ones that are overlapping. Once one is hidden it ignores it.
- `focusTrap.js`: Enable a keyboard focus trap for modals and menus.
- `keepWithinBox.js`: Offsets and element left/right to stay within parent.
- `inView.js`: detect when an element enters or exits the viewport.
- `resize.js`: detect when an element is resized.

### Stores

These are located in `src/stores`. You can put custom ones in `src/stores/misc.js` or create unique files for more complex ones.

```js
// Usage
import example from "$stores/example.js";
import { example } from "$stores/misc.js";
```

- `mq`: returns an object of media queries booleans if they are enabled or not. You can modify them in the js file.
- `previous`: returns the previous value of another store.
- `reducedMotion`: returns a boolean of front-end user event to enable/disable motion preference.
- `scrollY`: returns a number of window vertical scroll position. It is throttled using rAF for performance.
- `timer`: returns an object `{ timer, elapsed }`. `timer` has 5 methods (start, stop, toggle, set, reset) and `elapsed` is a store that is the number of ms.
- `viewport`: returns an object `{ width, height }` of the viewport dimensions. It is debounced for performance.

### Utils

Located in `src/utils/`.

```js
// Usage
import example from "$utils/example.js";
```

- `checkScrollDir.js`: Gets the user's scroll direction ("up" or "down")
- `csvDownload.js`: Converts a flat array of data to CSV content ready to be used as an `href` value for download.
- `generateId.js`: Generate an alphanumeric id.
- `loadCsv.js`: Loads and parses a CSV file.
- `loadImage.js`: Loads an image.
- `loadJson.js`: Loads and parses a JSON file.
- `loadPixels.js`: Loads the pixel data of an image via an offscreen canvas.
- `localStorage.js`: Read and write to local storage.
- `mapToArray.js`: Convenience function to convert a map to an array.
- `move.js`: transform translate function shorthand.
- `previous.js`: keep track of the previous value of a store.
- `transformSvg.js`: Custom transition lets you apply an svg transform property with the in/out svelte transition. Parameters (with defaults):
- `translate.js`: Convenience function for transform translate css.
- `urlParams.js`: Get and set url parameters.

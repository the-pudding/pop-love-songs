# Is the Love Song Dying?

The code behind [Is the Love Song Dying?](https://pudding.cool/2024/11/love-songs), a visual essay for
[The Pudding](https://pudding.cool) by David Mora and Michelle Jia. It sorts every Billboard Top 10 hit since 1958 into
seven types of love song, or none.

- **First release (November 2024):** songs through September 2023, labeled by hand and with GPT-4o.
- **December 2026 update:** 5,311 songs through the chart of December 26, 2026, all relabeled with Claude Sonnet 5.5.

## Where the data comes from

`src/data/pop-love-songs-data.json` is written by `npm run receive`, which takes what the piece needs from [foundational-billboard-hits-data](https://github.com/davidnmora/foundational-billboard-hits-data) (private). That repo collects the weekly chart, the lyrics, the labels (Claude Sonnet 5.5) and the artists on each song, and knows nothing about this one. Don't edit the JSON by hand; regenerate it. The first release's pipeline is [billboard-lyric-exploration](https://github.com/davidnmora/billboard-lyric-exploration).

## Related repos

| Repo                                                                                                         | Role                                                                                                                  |
| ------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| [foundational-billboard-hits-data](https://github.com/davidnmora/foundational-billboard-hits-data) (private) | Builds every dataset: weekly chart, lyrics, love-song labels, artists, images. Consumers take what they need from it. |
| [pop-music-collaboration-network](https://github.com/davidnmora/pop-music-collaboration-network)             | Consumer. Collaboration graph and site; reads its committed `data/input/`.                                            |
| [pop-music-lyric-map](https://github.com/davidnmora/pop-music-lyric-map)                                     | Consumer. Every lyric line of every Top 20 hit on a map. Replaced the archived lyric-viz.                             |
| [hot100](https://github.com/davidnmora/hot100)                                                               | Archived. Old home of the weekly chart; now `charts/` in the data repo. Kept for the Pudding piece's links.           |
| [pop-lyrics](https://github.com/davidnmora/pop-lyrics)                                                       | Archived (private). Old home of the lyrics; now `lyrics/`.                                                            |
| [love-song-labels](https://github.com/davidnmora/love-song-labels)                                           | Archived (private). Old home of the labels; now `labels/`.                                                            |
| [billboard-lyric-exploration](https://github.com/davidnmora/billboard-lyric-exploration)                     | Archived (private). The first release's pipeline (2023-24).                                                           |

## Where things are

| What                                              | Where                                                                                                                                  |
| ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| All text, including captions and methods          | `src/data/copy.js`                                                                                                                     |
| Song data                                         | `src/data/pop-love-songs-data.json`                                                                                                    |
| Script that takes the data                        | `tasks/receive-data.js`                                                                                                                |
| Date range of the chart                           | `MIN_DATE` (earliest debut) and `MAX_DATE` (last chart week) in `src/data/songs-data.js`                                               |
| Steps of the story: order, filters, example songs | `src/stores/storySteps.js`                                                                                                             |
| Love song types, their codes and colors           | `src/data/data-constants.js`                                                                                                           |
| Share of love songs per decade                    | `src/stores/aggregateSnakeChartPositions.js`                                                                                           |
| Audio clips of example songs                      | `static/assets/audio`                                                                                                                  |
| Labeling prompt, 2026 update                      | [Claude prompt](Claude%20prompt%20used%20to%20label%20love%20song%20types.md), a copy of `labels/prompts/label_v5.md` in the data repo |
| Labeling prompt, first release                    | [GPT prompt](GPT%20prompt%20used%20to%20label%20love%20song%20types.md)                                                                |

### Song data format

One row per song, in order of date:

```json
["Elvis Presley|The Jordanaires|", "Hard Headed Woman", 1958.59, 3, 2]
```

Performers (each followed by `|`), title, date the song first appeared on the Hot 100 (its chart debut, as a decimal year), love song type (0 is a
non-love song, see `LOVE_SONG_TYPE_CONSTANTS`), and total weeks in the Top 10.

### Updating the data

```bash
npm run receive
```

This reads a clone of [foundational-billboard-hits-data](https://github.com/davidnmora/foundational-billboard-hits-data) (private) beside this repo (or at the path in `FOUNDATIONAL_DATA`) and writes the file, which is not edited by hand. Afterwards, update `MAX_DATE`.

It stops, writing nothing, if a song has no artists in the data repo (run `make artists` there) or if the data no longer supports a claim in the text.

Every figure in the text comes from `src/data/copy-figures.json`, written beside the data by the same command, already rounded as the text shows it. All rounding, in the text and on the chart, goes through `src/data/rounding.js` (halves go up).

### Things to know about the data

- The piece's label codes (0-7, no Platonic Love) are not the data repo's `label_code`, which has an extra Platonic Love type (6) that shifts the last two. `tasks/receive-data.js` writes Platonic Love as 0 (non-love song).
- Rows are positional arrays, not objects. Field order is set by `SONG_DATA_COLUMNS_ENUM` in `src/data/data-constants.js`: performers, title, Hot 100 debut date (`hot_100_debut_date_as_decimal`), type, weeks in Top 10.
- Performers are the data repo's artists (`artists/`), each under its one standard name, in billing order. A leader's own band is a separate artist, written after the leader with a leading "& ": `"Kool|& The Gang|"`. Search and highlighting treat the two as separate artists (`getArrayOfPerformers`); the text shows "Kool & The Gang" (`formatPerformersForDisplay`), both in `src/data/data-utils.js`.
- A song's date is its Hot 100 debut, even when it reached the Top 10 years later: a Christmas standard sits at its original release, with all its Top 10 weeks.
- One exception, an editorial choice of this piece: `src/data/date-overrides.csv` (song, performer, piece_date, reason) places "Blinding Lights" (debut 2019-12-14) at 2020-01-04. `npm run receive` reads the file, checks each row (a song in the piece, a chart week from its debut to 8 weeks after) and applies it to the display date only.
- `MIN_DATE` in `src/data/songs-data.js` is the earliest debut, read from the data; `MAX_DATE` is the last chart week, typed by hand, not the last song's debut.

## Setup

```bash
npm install
```

## Development

```bash
npm run dev
```

To test on another device on your network: `npm run dev -- --host`.

### The 2026 update review page

`/dev/2026-update/` ([on GitHub Pages](https://the-pudding.github.io/pop-love-songs/dev/2026-update/)) shows every change since the version on pudding.cool (the November 2024 release, commit `23e340e`), for the authors' re-review. It is not linked from the piece, carries `noindex`, and is written at build time as plain HTML with no JavaScript (`src/routes/dev/2026-update/index.html/+server.js` renders `Page.svelte`), so it shares no code with the piece.

`/dev/2026-update/walkthrough/` is a shorter companion (`Walkthrough.svelte`): a summary, then every story step in two columns, the 2024 release beside today's piece, with a screenshot and the text of each, plus artist-search examples. Its screenshots live in `static/dev/2026-update/screens/` and are retaken with headless Chrome:

```bash
node tasks/dev-2026-update-screens.js before https://pudding.cool/2024/11/love-songs/
npm run build && npm run preview   # then, in another terminal:
node tasks/dev-2026-update-screens.js after http://localhost:4173/
```

Every number on it comes from `src/routes/dev/2026-update/report.json`. To regenerate after changing the data, the text or the story steps:

```bash
npm run dev-2026-update   # runs tasks/dev-2026-update.js, no network or git needed
npm run build
```

The script compares today's `src/data` and `src/stores` with two saved snapshots under `src/routes/dev/2026-update/baseline/`: `2024-11-release/` (data, text and story steps as served on pudding.cool) and `2026-12-20-draft/` (commit `5e02bbe`, used to say which changes came on December 20 and which on December 21–22).

## Deploy

```bash
npm run build
```

This generates a directory called `build` with the statically rendered app.

A shortcut for github pages:

```bash
make github
```

Deploying to Pudding AWS (pudding.cool; needs The Pudding's AWS credentials):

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

Built on The Pudding's [svelte-starter](https://github.com/the-pudding/svelte-starter); its documentation covers the template's conventions.

_Do not use or reproduce The Pudding logos or fonts without written permission._

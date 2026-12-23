// The walk-through at /dev/2026-update/walkthrough/ is, like the review page, written as one static HTML file at build time, with no JavaScript,
// so it shares no code with the piece and cannot change the piece's bundle. Walkthrough.svelte is rendered on the server only.
import Page from "../../Walkthrough.svelte";
import variables from "$styles/variables.css?raw";
import fonts from "$styles/font.css?raw";

export const prerender = true;

const BASE = `*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; background: var(--color-cream-background); color: var(--color-gray-900); }
:root { --sans: "Atlas Grotesk", -apple-system, BlinkMacSystemFont, Helvetica, Arial, sans-serif;
	--serif: "Tiempos Text Web", Iowan Old Style, Times New Roman, Times, serif;
	--mono: Menlo, Consolas, Monaco, monospace; --color-bg: var(--color-cream-background); }`;

export function GET() {
	const { html, head, css } = Page.render();
	return new Response(
		`<!doctype html><html lang="en"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" />${head}<style>${variables}\n${fonts}\n${BASE}\n${css.code}</style></head><body>${html}</body></html>`,
		{ headers: { "content-type": "text/html; charset=utf-8" } }
	);
}

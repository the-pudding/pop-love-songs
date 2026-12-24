// Screenshots of every story step for the walk-through at /dev/2026-update/walkthrough/.
//   node tasks/dev-2026-update-screens.js before https://pudding.cool/2024/11/love-songs/
//   node tasks/dev-2026-update-screens.js after http://localhost:4173/        (npm run build && npm run preview)
// After the last step it also types each of SEARCHES into "Highlight artists..." and captures the results.
// Drives a headless Chrome over its debugging port (no dependencies), pressing the right arrow key between steps.
import fs from "fs";
import os from "os";
import path from "path";
import { spawn } from "child_process";
import { fileURLToPath } from "url";

const [side, url, only] = process.argv.slice(2);
const ONLY_SEARCH = only === "search"; // add "search" to retake just the artist-search screenshots
// add a step number (7) or a range (10-17) to retake just those steps; ranges can run at the same time
const RANGE = /^\d+(-\d+)?$/.test(only ?? "")
	? only.split("-").map(Number)
	: null;
if (!["before", "after"].includes(side) || !url)
	throw new Error("usage: dev-2026-update-screens.js before|after <url>");
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "static/dev/2026-update/screens");
const STEPS = 25;
const [WIDTH, HEIGHT] = [1280, 800];
const SETTLE_MS = ONLY_SEARCH ? 1200 : 7000; // the bubbles keep moving for a few seconds after each step
// artist searches whose results differ between the two versions; the first is also selected, to show the highlight
const SEARCHES = ["diddy", "nelson", "jackson", "mellencamp", "kool"];
const PORT = 9300 + Math.floor(Math.random() * 500);
const CHROME =
	process.env.CHROME ||
	"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const profile = fs.mkdtempSync(path.join(os.tmpdir(), "screens-"));
const chrome = spawn(
	CHROME,
	[
		"--headless=new",
		`--remote-debugging-port=${PORT}`,
		`--user-data-dir=${profile}`,
		`--window-size=${WIDTH},${HEIGHT}`,
		"--hide-scrollbars",
		"--mute-audio",
		"about:blank"
	],
	{ stdio: "ignore" }
);

try {
	let targets;
	for (let i = 0; i < 50 && !targets; i++) {
		await sleep(200);
		targets = await fetch(`http://127.0.0.1:${PORT}/json`)
			.then((r) => r.json())
			.catch(() => null);
	}
	const ws = new WebSocket(
		targets.find((t) => t.type === "page").webSocketDebuggerUrl
	);
	await new Promise((r) => (ws.onopen = r));
	let id = 0;
	const pending = new Map();
	ws.onmessage = (e) => {
		const m = JSON.parse(e.data);
		if (m.id && pending.has(m.id)) {
			pending.get(m.id)(m.result);
			pending.delete(m.id);
		}
	};
	const send = (method, params = {}) =>
		new Promise((r) => {
			pending.set(++id, r);
			ws.send(JSON.stringify({ id, method, params }));
		});

	const shot = async (file, clip) => {
		const { data } = await send("Page.captureScreenshot", {
			format: "webp",
			quality: 72,
			...(clip ? { clip } : {})
		});
		fs.writeFileSync(path.join(OUT, file), Buffer.from(data, "base64"));
		console.log(file);
	};

	await send("Emulation.setDeviceMetricsOverride", {
		width: WIDTH,
		height: HEIGHT,
		deviceScaleFactor: 1,
		mobile: false
	});
	await send("Page.navigate", { url });
	await sleep(SETTLE_MS + 5000);
	for (let step = 1; step <= (RANGE?.at(-1) ?? STEPS); step++) {
		if (step > 1) {
			for (const type of ["keyDown", "keyUp"])
				await send("Input.dispatchKeyEvent", {
					type,
					key: "ArrowRight",
					code: "ArrowRight",
					windowsVirtualKeyCode: 39
				});
			// steps well before the range only need to be passed through
			await sleep(RANGE && step < RANGE[0] - 2 ? 1200 : SETTLE_MS);
		}
		if (ONLY_SEARCH || (RANGE && step < RANGE[0])) continue;
		await shot(`${side}-${String(step).padStart(2, "0")}.webp`);
	}

	const key = async (k, code) => {
		for (const type of ["keyDown", "keyUp"])
			await send("Input.dispatchKeyEvent", {
				type,
				key: k,
				code: k,
				windowsVirtualKeyCode: code
			});
	};
	const focusSearch = () =>
		send("Runtime.evaluate", {
			expression: `document.querySelector('input[placeholder^="Highlight artists"]').focus()`
		});
	if (!RANGE) await sleep(3000);
	const search = async (q) => {
		await focusSearch();
		await send("Input.insertText", { text: q });
		await sleep(1500);
	};
	for (const q of RANGE ? [] : SEARCHES) {
		await search(q);
		await shot(`${side}-search-${q}.webp`, {
			x: 0,
			y: 0,
			width: WIDTH,
			height: 560,
			scale: 1
		});
		await key("Escape", 27);
		await sleep(800);
	}
	// last, because selecting an artist moves the focus to the song search
	if (!RANGE) {
		await search(SEARCHES[0]);
		await key("ArrowDown", 40);
		await key("Enter", 13);
		await sleep(6000);
		await shot(`${side}-search-${SEARCHES[0]}-selected.webp`);
	}
	ws.close();
} finally {
	chrome.kill();
	await sleep(1000); // Chrome is still writing to its profile as it exits
	fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
}

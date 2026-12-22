// Prints every figure in the copy with its value, and fails if the rendered text or a hand-written figure is off.
import { existsSync, readFileSync } from "fs";
import path from "path";
import { createServer } from "vite";

const server = await createServer({
	configFile: false,
	logLevel: "error",
	server: { middlewareMode: true },
	resolve: { alias: { $data: path.resolve("src/data") } }
});
const { figures, labelAccuracy } = await server.ssrLoadModule("/src/data/copy-figures.js");
const { default: copy } = await server.ssrLoadModule("/src/data/copy.js");
await server.close();

const problems = [];
const flat = (obj, prefix = "") =>
	Object.entries(obj).flatMap(([key, value]) =>
		typeof value === "object" ? flat(value, `${prefix}${key}.`) : [[prefix + key, value]]
	);
for (const [name, value] of flat({ ...figures, labelAccuracy })) {
	console.log(`${name.padEnd(36)} ${Number.isInteger(value) ? value : value.toFixed(2)}`);
	if (!Number.isFinite(value)) problems.push(`${name} is ${value}`);
}

const text = JSON.stringify(copy);
for (const bad of ["undefined", "NaN", "${"])
	if (text.includes(bad)) problems.push(`copy contains "${bad}"`);

const { sixties, modern } = figures.share.serenade;
const drop = 1 - modern / sixties;
if (drop < 0.18 || drop >= 0.25)
	problems.push(`Serenades fell ${Math.round(100 * drop)}%, copy says "down by nearly a quarter"`);

// The label accuracy comes from the data repo's report; compare when it is checked out next to this repo.
const report = "../foundational-billboard-hits-data/labels/report/final.md";
if (existsSync(report)) {
	const md = readFileSync(report, "utf8");
	const found = {
		songs: +md.match(/Scored on the (\d+) human-labeled songs/)?.[1],
		sameCategory: +md.match(/Same category: (\d+)%/)?.[1],
		loveOrNot: +md.match(/Love vs non-love: (\d+)%/)?.[1]
	};
	for (const key in found)
		if (found[key] !== labelAccuracy[key])
			problems.push(`labelAccuracy.${key} is ${labelAccuracy[key]}, ${report} says ${found[key]}`);
} else console.log(`skipped labelAccuracy: ${report} not found`);

if (problems.length) {
	console.error(`\n${problems.join("\n")}`);
	process.exit(1);
}
console.log("\ncopy figures match the data");

import { readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { NOW } from "../app";
import { SCREENS, type Screen } from "./screens";
import { type CaptureSet, SETS } from "./sets";

const screensDir = path.join(import.meta.dirname, "../screens");

const belongs = (screen: Screen, set: CaptureSet) =>
	(set.base || !!screen.variants) &&
	(!screen.only || screen.only === (set.mobile ? "mobile" : "desktop"));

/** Width and height from the header of a PNG. */
function sizeOf(file: string) {
	const png = readFileSync(file);
	return { width: png.readUInt32BE(16), height: png.readUInt32BE(20) };
}

/**
 * Runs after the capture: writes `screens/manifest.json`, deletes the pictures of screens
 * that left the list, and fails if a screen of the list has no picture.
 */
export default function writeManifest() {
	const sets = Object.entries(SETS);
	const onDisk = new Set(
		sets.flatMap(([name]) =>
			readdirSync(path.join(screensDir, name)).map((file) => `${name}/${file}`),
		),
	);
	const missing: string[] = [];

	const screens = SCREENS.map((screen) => {
		const { id, route, state, data, now } = screen;
		const files = sets
			.filter(([, set]) => belongs(screen, set))
			.flatMap(([name]) => {
				const file = `${name}/${id}.png`;
				if (!onDisk.delete(file)) {
					missing.push(file);
					return [];
				}
				return [{ set: name, file, ...sizeOf(path.join(screensDir, file)) }];
			});
		return { id, route, state, data, now: now ?? NOW.toISOString(), files };
	});

	for (const file of onDisk) rmSync(path.join(screensDir, file));
	const manifest = {
		sets: Object.fromEntries(
			sets.map(([name, { viewport, locale, theme }]) => [name, { viewport, locale, theme }]),
		),
		screens,
	};
	writeFileSync(
		path.join(screensDir, "manifest.json"),
		`${JSON.stringify(manifest, null, "\t")}\n`,
	);
	if (missing.length) throw new Error(`Not captured: ${missing.join(", ")}`);
}

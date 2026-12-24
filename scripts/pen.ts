/**
 * The pen.dev CLI, and then the design files without `fileToken`. Every save writes that
 * field, pen.dev's share API accepts it, and this repo is public. pen:lint fails if one is
 * committed anyway, as after a save in the desktop app.
 *
 * bun run pen <cli arguments>
 */
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { DESIGN_DIR } from "./pen-lint";

/** The text of a `.pen` without its `fileToken`, in the format pen.dev writes. */
export function withoutFileToken(text: string): string {
	const { fileToken, ...doc } = JSON.parse(text);
	return fileToken === undefined ? text : JSON.stringify(doc, null, 2);
}

if (import.meta.main) {
	const { exitCode } = Bun.spawnSync(["bunx", "@pen.dev/cli@latest", ...process.argv.slice(2)], {
		stdio: ["inherit", "inherit", "inherit"],
	});
	for (const name of readdirSync(DESIGN_DIR).filter((name) => name.endsWith(".pen"))) {
		const path = join(DESIGN_DIR, name);
		const saved = readFileSync(path, "utf8");
		const clean = withoutFileToken(saved);
		if (clean !== saved) writeFileSync(path, clean);
	}
	process.exit(exitCode);
}

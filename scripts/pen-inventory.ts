/**
 * pen-inventory: every pen.dev id cited in the repo exists in a saved `.pen`.
 *
 * A design that was drawn and never saved leaves ids in the code that point at
 * nothing, and no render shows it. Two sources: backticked ids in
 * `docs/platforms/<platform>/DESIGN_MAP.md`, and
 * `// pen.dev: <id> "<name>"` comments in apps/ and packages/. The comment's name
 * must also be the node's name, or the comment points at the wrong node.
 *
 * bun run pen:inventory   (reads the JSON: no CLI, no login)
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { nodesById, readPens } from "./pen-lint";

export interface Citation {
	where: string;
	id: string;
	name?: string;
}

/** An id has five or six letters and digits. `Button` in backticks would look like one. */
const MAP_ID = /`([A-Za-z0-9]{5,6})`/g;
const COMMENT = /pen\.dev: (\S+)(?: "([^"]*)")?/g;

export const mapCitations = (where: string, text: string): Citation[] =>
	[...text.matchAll(MAP_ID)].map(([, id = ""]) => ({ where, id }));

export const codeCitations = (where: string, text: string): Citation[] =>
	[...text.matchAll(COMMENT)].map(([, id = "", name]) => ({ where, id, name }));

export function missingCitations(citations: Citation[], names: Map<string, string>): string[] {
	return citations.flatMap(({ where, id, name }) => {
		if (!names.has(id)) return [`${where}: ${id} is in no .pen file`];
		if (name === undefined || name === names.get(id)) return [];
		return [`${where}: ${id} is named "${names.get(id)}", not "${name}"`];
	});
}

if (import.meta.main) {
	const root = join(import.meta.dir, "..");
	const read = (pattern: string, cite: typeof mapCitations) =>
		[...new Bun.Glob(pattern).scanSync(root)]
			.filter((path) => !path.includes("node_modules/"))
			.flatMap((path) => cite(path, readFileSync(join(root, path), "utf8")));
	const maps = read("docs/platforms/*/DESIGN_MAP.md", mapCitations);
	const code = read("{apps,packages}/*/{src,components,app,lib}/**/*.{ts,tsx}", codeCitations);
	if (!maps.length || !code.length) {
		console.error(`pen-inventory: ${maps.length} ids in the maps, ${code.length} in the code`);
		process.exit(2);
	}
	const names = new Map(
		readPens().flatMap(({ doc }) =>
			[...nodesById(doc.children)].map(([id, node]) => [id, String(node.name ?? "")] as const),
		),
	);
	const missing = missingCitations([...maps, ...code], names);
	for (const line of missing) console.error(line);
	if (missing.length) process.exit(1);
	console.log(
		`pen-inventory: ${maps.length} ids in the maps, ${code.length} in the code: all saved`,
	);
}

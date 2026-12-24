/**
 * pen-audit: compares a saved `.pen` with its version at a git ref, frame by frame.
 * A save can lose nodes of a frame nobody touched, and a `.pen` diff is unreadable:
 * this fails when a top-level frame is gone, or when nodes were removed from a frame
 * that wasn't declared in `--frames`.
 *
 * bun run pen:audit <file.pen> [--frames id,id] [--base <ref>]   (base: HEAD)
 */
import { readFileSync } from "node:fs";
import { basename, dirname } from "node:path";
import { parseArgs } from "node:util";

type Node = Record<string, unknown> & { id: string; name?: string; children?: Node[] };
export interface PenDoc {
	version: string;
	children: Node[];
}
export interface FrameDiff {
	id: string;
	name: string;
	added: number;
	removed: number;
	changed: number;
}

const topLevel = (doc: PenDoc | null) =>
	new Map(
		(doc?.children ?? [])
			.flatMap((node) => (node.type === "page" ? (node.children ?? []) : [node]))
			.map((node) => [node.id, node]),
	);

/** A save reorders keys: that isn't a change. */
const sorted = (_key: string, value: unknown) =>
	value && typeof value === "object" && !Array.isArray(value)
		? Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)))
		: value;

/** id → its own properties and the order of its children, nodes inside overrides included. */
function signatures(value: unknown, out = new Map<string, string>()): Map<string, string> {
	if (!value || typeof value !== "object") return out;
	if (!Array.isArray(value) && typeof (value as Node).id === "string") {
		const { children = [], ...own } = value as Node;
		out.set(own.id, JSON.stringify({ ...own, "#children": children.map((c) => c.id) }, sorted));
	}
	for (const child of Object.values(value)) signatures(child, out);
	return out;
}

export function auditPen(before: PenDoc | null, after: PenDoc, declared: string[] = []) {
	const violations: string[] = [];
	const frames: FrameDiff[] = [];
	const was = topLevel(before);
	const is = topLevel(after);
	for (const id of new Set([...was.keys(), ...is.keys()])) {
		const a = signatures(was.get(id));
		const b = signatures(is.get(id));
		const name = is.get(id)?.name ?? was.get(id)?.name ?? "";
		const added = [...b.keys()].filter((k) => !a.has(k)).length;
		const removed = [...a.keys()].filter((k) => !b.has(k)).length;
		const changed = [...b].filter(([k, own]) => a.has(k) && a.get(k) !== own).length;
		if (added + removed + changed === 0) continue;
		frames.push({ id, name, added, removed, changed });
		if (!is.has(id)) violations.push(`top-level frame removed: ${id} "${name}"`);
		else if (removed > 0 && !declared.includes(id)) {
			violations.push(`${removed} node(s) removed from an undeclared frame: ${id} "${name}"`);
		}
	}
	return { frames, violations };
}

function git(cwd: string, ...args: string[]) {
	return Bun.spawnSync(["git", ...args], { cwd });
}

if (import.meta.main) {
	const { values, positionals } = parseArgs({
		allowPositionals: true,
		options: { frames: { type: "string" }, base: { type: "string", default: "HEAD" } },
	});
	const file = positionals[0];
	if (!file) {
		console.error("usage: bun run pen:audit <file.pen> [--frames id,id] [--base <ref>]");
		process.exit(2);
	}
	const cwd = dirname(file);
	if (!git(cwd, "rev-parse", "--verify", "--quiet", `${values.base}^{commit}`).success) {
		console.error(`pen-audit: base "${values.base}" does not exist`);
		process.exit(2);
	}
	// A valid base without the file: the file is new.
	const show = git(cwd, "show", `${values.base}:./${basename(file)}`);
	const before: PenDoc | null = show.success ? JSON.parse(show.stdout.toString()) : null;
	const after: PenDoc = JSON.parse(readFileSync(file, "utf8"));
	const { frames, violations } = auditPen(before, after, values.frames?.split(","));
	console.log(`format ${before?.version ?? "(new file)"} → ${after.version}`);
	for (const f of frames)
		console.log(`${f.id} "${f.name}" +${f.added} −${f.removed} ~${f.changed}`);
	for (const v of violations) console.error(v);
	if (violations.length) process.exit(1);
}

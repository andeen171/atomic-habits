/**
 * pen-lint: the mistakes in the design files that pen.dev doesn't report.
 *
 * It reads the saved JSON, so it needs neither the `pen` CLI nor a login and runs
 * in CI. What pen.dev drops before saving never reaches it: look at the export too
 * (`.claude/skills/design-first/reference/pen-gotchas.md`).
 *
 * Library (`atomic.lib.pen`): no `imports`; no `atomic:` anywhere; variables equal
 * to theme.ts (`pen-tokens.ts`).
 * Leaf (any other `.pen`): imports exactly `{"atomic": "atomic.lib.pen"}`; no
 * `variables` or `themes`; whatever belongs to the library carries `atomic:`: tokens
 * (`$atomic:--text`), `ref`, `slot`, each segment of a `descendants` key and theme
 * axes (`"atomic:mode"`).
 * Both: every id, token, theme value and variant that is used exists; top-level
 * names are filled in and unique; nothing sits on top of anything else on a page; no
 * `fileToken` (`pen.ts`).
 *
 * bun run pen:lint [dir]                             exits 1 on a violation
 * bun run pen:spot <file.pen> [page]                 where a new screen goes
 * bun run pen:spot <file.pen> --under <id>           where a variant of <id> goes
 */
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { type PenVariables, tokenDrift } from "./pen-tokens";

export const LIB_NAME = "atomic.lib.pen";
const ALIAS = "atomic";
const PREFIX = `${ALIAS}:`;
/** Values a person reads: "$10" there is text, not a token. */
const PROSE_KEYS = new Set(["content", "context", "name", "description"]);
const TOKEN = /^\$[A-Za-z_-][\w:/-]*$/;

type Node = Record<string, unknown>;
export interface PenFile {
	name: string;
	doc: Node;
}
export interface Violation {
	file: string;
	path: string;
	message: string;
}

const isObject = (v: unknown): v is Node => typeof v === "object" && v !== null;
const nodes = (v: unknown): Node[] => (Array.isArray(v) ? v.filter(isObject) : []);
const bare = (s: string) => (s.startsWith(PREFIX) ? s.slice(PREFIX.length) : s);

/** The pages of a file. Before format 2.26 the frames sat at the document root. */
function pagesOf(doc: Node): { name: string; children: Node[] }[] {
	const children = nodes(doc.children);
	return children.some((n) => n.type === "page")
		? children.map((page) => ({ name: String(page.name ?? ""), children: nodes(page.children) }))
		: [{ name: "", children }];
}

/** Every node by id, the ones inside an instance's overrides included. */
export function nodesById(value: unknown, out = new Map<string, Node>()): Map<string, Node> {
	if (!isObject(value)) return out;
	if (!Array.isArray(value) && typeof value.id === "string") out.set(value.id, value);
	for (const child of Object.values(value)) nodesById(child, out);
	return out;
}

interface Ctx {
	isLib: boolean;
	own: Map<string, Node>;
	lib: Map<string, Node>;
	variables: Node;
	themes: Record<string, string[]>;
	report(path: string, message: string): void;
}

/**
 * A name that may belong to the library: returns what is wrong with how it is
 * written, or undefined. `ownToo`: a leaf has ids of its own, never tokens or axes.
 */
function spelling(name: string, inLib: boolean, ctx: Ctx, ownToo = false): string | undefined {
	const prefixed = name.startsWith(PREFIX);
	if (ctx.isLib) {
		if (prefixed) return `the library never uses ${PREFIX}`;
		return inLib ? undefined : `does not exist in ${LIB_NAME}`;
	}
	if (prefixed) return inLib ? undefined : `does not exist in ${LIB_NAME}`;
	if (inLib) return `belongs to ${LIB_NAME}: write ${PREFIX}${name}`;
	return ownToo ? undefined : `does not exist in ${LIB_NAME}`;
}

function checkId(id: unknown, path: string, ctx: Ctx): void {
	if (typeof id !== "string") return;
	const problem = spelling(id, ctx.lib.has(bare(id)), ctx, ctx.own.has(id));
	if (problem) ctx.report(path, `${id} ${problem}`);
}

function checkTheme(theme: Node, path: string, ctx: Ctx): void {
	for (const [axis, value] of Object.entries(theme)) {
		const values = ctx.themes[bare(axis)];
		const problem = spelling(axis, values !== undefined, ctx);
		if (problem) ctx.report(path, `theme axis ${axis} ${problem} (pen.dev ignores it)`);
		else if (!values?.includes(String(value))) {
			ctx.report(path, `theme ${axis} has no value "${value}" (${values?.join(", ")})`);
		}
	}
}

/** `ref`: the component of `node`, which an override of a nested instance doesn't repeat. */
function checkVariant(node: Node, ref: unknown, path: string, ctx: Ctx): void {
	if (!isObject(node.variant) || typeof ref !== "string") return;
	const component = ctx.lib.get(bare(ref)) ?? ctx.own.get(ref);
	const axes = isObject(component?.reusable) ? component.reusable : {};
	for (const [axis, value] of Object.entries(node.variant)) {
		const values = axes[axis];
		if (!Array.isArray(values) || !values.includes(value)) {
			ctx.report(path, `${ref} has no variant ${axis}="${value}" (draws the default one)`);
		}
	}
}

function walk(value: unknown, path: string, ctx: Ctx, libOverride = false): void {
	if (typeof value === "string") {
		if (!TOKEN.test(value)) return;
		const name = value.slice(1);
		const problem = spelling(name, bare(name) in ctx.variables, ctx);
		if (problem) ctx.report(path, `token ${name} ${problem} (draws black)`);
		return;
	}
	if (Array.isArray(value)) {
		value.forEach((item, i) => walk(item, `${path}[${i}]`, ctx));
		return;
	}
	if (!isObject(value)) return;
	checkVariant(value, value.ref, `${path}.variant`, ctx);
	// An override object without its own `ref` is still inside the library's instance.
	const libInstance =
		ctx.isLib || (typeof value.ref === "string" ? value.ref.startsWith(PREFIX) : libOverride);
	for (const [key, v] of Object.entries(value)) {
		const at = `${path}.${key}`;
		if (PROSE_KEYS.has(key) || key === "variant") continue;
		if (key === "ref") checkId(v, at, ctx);
		else if (key === "slot" && Array.isArray(v)) for (const id of v) checkId(id, at, ctx);
		else if (key === "theme" && isObject(v)) checkTheme(v, at, ctx);
		else if (key === "descendants" && isObject(v)) {
			for (const [target, override] of Object.entries(v)) {
				const where = `${at}[${JSON.stringify(target)}]`;
				if (libInstance) for (const segment of target.split("/")) checkId(segment, where, ctx);
				walk(override, where, ctx, libInstance);
				const nested = bare(target.split("/").at(-1) ?? "");
				const instance = ctx.lib.get(nested) ?? ctx.own.get(nested);
				if (isObject(override) && !override.ref) {
					checkVariant(override, instance?.ref, `${where}.variant`, ctx);
				}
			}
		} else walk(v, at, ctx);
	}
}

function lintNames(file: PenFile, report: Ctx["report"]): void {
	const seen = new Set<string>();
	for (const node of pagesOf(file.doc).flatMap((page) => page.children)) {
		const name = String(node.name ?? "").trim();
		if (!name) report(String(node.id), "top-level node without a name");
		else if (seen.has(name)) report(String(node.id), `top-level name "${name}" is repeated`);
		seen.add(name);
	}
}

const GAP = 120;
/** A column (a screen and its variants) taller than this becomes another screen. */
export const MAX_COLUMN = 6000;
// shortcut: an automatic size is unknown without the CLI. The lint counts it as 1, so it only
// flags what surely overlaps; pen:spot counts it as a desktop screen. Give top-level frames a
// fixed width and height to have both exact.
const LINT_UNKNOWN = { width: 1, height: 1 };
const SPOT_UNKNOWN = { width: 1440, height: 900 };

interface Box {
	id: string;
	name: string;
	x: number;
	y: number;
	w: number;
	h: number;
}

const num = (v: unknown, fallback: number) => (typeof v === "number" ? v : fallback);

function boxesOf(children: Node[], byId: Map<string, Node>, unknown = LINT_UNKNOWN): Box[] {
	return children.map((node) => {
		// A top-level instance without its own size has its component's.
		const component = byId.get(bare(String(node.ref ?? "")));
		return {
			id: String(node.id),
			name: String(node.name ?? ""),
			x: num(node.x, 0),
			y: num(node.y, 0),
			w: num(node.width ?? component?.width, unknown.width),
			h: num(node.height ?? component?.height, unknown.height),
		};
	});
}

function lintCanvas(file: PenFile, byId: Map<string, Node>, report: Ctx["report"]): void {
	for (const page of pagesOf(file.doc)) {
		const boxes = boxesOf(page.children, byId);
		boxes.forEach((a, i) => {
			for (const b of boxes.slice(i + 1)) {
				if (a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h) {
					report(
						`page "${page.name}"`,
						`${a.id} "${a.name}" overlaps ${b.id} "${b.name}": bun run pen:spot ${file.name} "${page.name}"`,
					);
				}
			}
		});
	}
}

const idsOf = (doc: Node) => nodesById(doc.children);

/** Where a new screen goes: the right end of the page's first row. */
export function pageSpot(doc: Node, pageName?: string, lib: Node = {}): { x: number; y: number } {
	const pages = pagesOf(doc);
	const page = pages.length === 1 && !pageName ? pages[0] : pages.find((p) => p.name === pageName);
	if (!page) {
		throw new Error(`no page "${pageName ?? ""}". Pages: ${pages.map((p) => p.name).join(", ")}`);
	}
	const byId = new Map([...idsOf(lib), ...idsOf(doc)]);
	const boxes = boxesOf(page.children, byId, SPOT_UNKNOWN);
	return {
		x: Math.max(0, ...boxes.map((b) => b.x + b.w + GAP)),
		y: Math.min(0, ...boxes.map((b) => b.y)),
	};
}

/** Where a variant of `id` goes: under the last frame of its column. */
export function columnSpot(doc: Node, id: string, lib: Node = {}): { x: number; y: number } {
	const byId = new Map([...idsOf(lib), ...idsOf(doc)]);
	const boxes = pagesOf(doc)
		.map((page) => boxesOf(page.children, byId, SPOT_UNKNOWN))
		.find((page) => page.some((b) => b.id === id));
	const original = boxes?.find((b) => b.id === id);
	if (!boxes || !original) throw new Error(`no top-level frame "${id}"`);
	const column = boxes.filter((b) => b.x === original.x);
	const y = Math.max(...column.map((b) => b.y + b.h)) + GAP;
	if (y + original.h - Math.min(...column.map((b) => b.y)) > MAX_COLUMN) {
		throw new Error(`the column of ${id} would pass ${MAX_COLUMN}px: make it a new screen`);
	}
	return { x: original.x, y };
}

export function lintDesign(files: PenFile[]): Violation[] {
	const lib = files.find((f) => f.name === LIB_NAME);
	if (!lib) return [{ file: LIB_NAME, path: "", message: "not found" }];
	const out: Violation[] = [];
	const libIds = idsOf(lib.doc);
	const variables = isObject(lib.doc.variables) ? lib.doc.variables : {};
	for (const file of files) {
		const isLib = file === lib;
		const report = (path: string, message: string) => {
			out.push({ file: file.name, path, message });
		};
		if (isLib) {
			if ("imports" in file.doc) report("imports", "the library imports nothing");
			for (const { name, message } of tokenDrift(variables as PenVariables)) {
				report(`variables ${name}`, message);
			}
		} else {
			if (JSON.stringify(file.doc.imports) !== JSON.stringify({ [ALIAS]: LIB_NAME })) {
				report("imports", `must be exactly {"${ALIAS}": "${LIB_NAME}"}`);
			}
			for (const key of ["variables", "themes"]) {
				if (key in file.doc) report(key, `a leaf has none: they live in ${LIB_NAME}`);
			}
		}
		if ("fileToken" in file.doc) {
			report(
				"fileToken",
				"pen.dev's share token, and this repo is public: `bun run pen status` drops it",
			);
		}
		const own = idsOf(file.doc);
		walk(file.doc.children, "children", {
			isLib,
			own,
			lib: libIds,
			variables,
			themes: (lib.doc.themes ?? {}) as Record<string, string[]>,
			report,
		});
		lintNames(file, report);
		lintCanvas(file, new Map([...libIds, ...own]), report);
	}
	return out;
}

export const DESIGN_DIR = join(import.meta.dir, "../docs/design");
export const readPens = (dir = DESIGN_DIR): PenFile[] =>
	readdirSync(dir)
		.filter((name) => name.endsWith(".pen"))
		.sort()
		.map((name) => ({ name, doc: JSON.parse(readFileSync(join(dir, name), "utf8")) }));

function spot(args: string[]): void {
	const [name, page, under] = args;
	const files = readPens();
	const file = files.find((f) => f.name === name);
	const lib = files.find((f) => f.name === LIB_NAME)?.doc;
	if (!file || (page === "--under" && !under)) {
		throw new Error("usage: bun run pen:spot <file.pen> [page] | <file.pen> --under <id>");
	}
	const { x, y } =
		page === "--under" && under ? columnSpot(file.doc, under, lib) : pageSpot(file.doc, page, lib);
	console.log(`x: ${x}, y: ${y}`);
}

if (import.meta.main) {
	const [first, ...rest] = process.argv.slice(2);
	if (first === "--spot") {
		try {
			spot(rest);
		} catch (error) {
			console.error((error as Error).message);
			process.exit(1);
		}
	} else {
		const files = readPens(first);
		const violations = lintDesign(files);
		for (const v of violations) console.error(`${v.file} ${v.path}: ${v.message}`);
		if (violations.length) {
			console.error(`pen-lint: ${violations.length} violation(s)`);
			process.exit(1);
		}
		console.log(`pen-lint: ${files.map((f) => f.name).join(", ")} ok`);
	}
}

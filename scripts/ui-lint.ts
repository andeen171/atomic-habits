/**
 * ui-lint: what `docs/standards.md` forbids in the UI and Biome 1.9 can't see.
 *
 * - `color`: a color literal, a named color or a class of Tailwind's own palette.
 *   Colors come from `@atomic/core/theme`.
 * - `text`: words in JSX, or in an attribute or property a person reads or hears
 *   (`aria-label`, `placeholder`, `{ title: "Saved" }`). Copy comes from the i18n catalogs.
 * - `control`: a control of the browser or of React Native that the app has its own
 *   component for. A control without one (web `<select>`, `<input type="radio">`) passes.
 * - `large-file`: more than MAX_LINES lines.
 *
 * `ui-lint-baseline.json` holds what was there before, by file and text, never by line.
 * It only shrinks: a violation that is fixed and still listed fails too.
 *
 * bun run ui:lint             exits 1 on a new violation or a stale entry
 * bun run ui:lint --update    drops what was fixed; never adds. Without a baseline file, writes one
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";

/** Nine files in ten have at most 455 lines: 500 stops the outliers, not the usual screen. */
export const MAX_LINES = 500;
/** A listed file may grow up to the next multiple of this. */
const LINE_STEP = 100;

export type Rule = "color" | "text" | "control" | "large-file";
export interface Finding {
	rule: Rule;
	file: string;
	line: number;
	/** What the baseline knows it by. */
	text: string;
	hint: string;
	/** How much it adds to the baseline entry. */
	amount: number;
}
/** rule → file → text → how many. */
export type Baseline = Record<string, Record<string, Record<string, number>>>;

const NAMED = "white|black|red|green|blue|gr[ae]y|yellow|orange|purple|pink|brown|cyan|magenta";
const HUES =
	"slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
const COLORS = [
	// Not an HTML entity (&#123;), a hash in a URL (/#add) or an SVG id (url(#fade)).
	/(?<![\w&/]|url\()#(?:[\da-f]{8}|[\da-f]{6}|[\da-f]{3,4})(?![\w-])/gi,
	// Numbers only: rgb(var(--x) / 0.5) and rgba(${r}, …) start from a token.
	/(?<![a-z-])(?:rgb|hsl)a?\(\s*[\d.][^)]*\)/gi,
	/(?<![a-z-])(?:hwb|lab|lch|oklab|oklch)\(\s*[\d.][^)]*\)/gi,
	new RegExp(
		`(?<![\\w-])(?:bg|text|border(?:-[trblxyse])?|ring|ring-offset|fill|stroke|from|via|to|shadow|outline|decoration|divide|caret|accent|placeholder)-(?:white|black|(?:${HUES})-\\d{2,3})(?:/[\\w.%[\\]]+)?(?![\\w-])`,
		"g",
	),
];
const NAMED_COLOR = new RegExp(`^(?:${NAMED})$`, "i");
const CSS_NAMED = new RegExp(
	`(?<=(?:color|fill|stroke|background)\\s*:\\s*)(?:${NAMED})(?![\\w-])`,
	"gi",
);
const COLOR_KEY = /color$|^(?:fill|stroke|background)(?:Style)?$/i;

const TEXT_ATTRIBUTES = new Set([
	"accessibilityHint",
	"accessibilityLabel",
	"alt",
	"aria-description",
	"aria-label",
	"aria-placeholder",
	"aria-roledescription",
	"aria-valuetext",
	"description",
	"hint",
	"label",
	"placeholder",
	"subtitle",
	"title",
]);
const LETTER = /\p{L}/u;

const WEB_TAGS: Record<string, string> = {
	textarea: "Textarea",
	dialog: "Dialog",
	progress: "ProgressBar",
	meter: "ProgressBar",
};
/** `<input>` by type. A type that is missing here has no component of ours. */
const WEB_INPUTS: Record<string, string> = {
	checkbox: "Switch",
	date: "DatePicker",
	number: "NumberField",
	time: "TimeField",
	email: "Input",
	password: "Input",
	search: "Input",
	tel: "Input",
	text: "Input",
	url: "Input",
};
const NATIVE_IMPORTS: Record<string, string> = {
	ActionSheetIOS: "components/sheet/action-list",
	Alert: "components/sheet/confirm-sheet, or a toast with Undo",
	Button: "components/ui/button",
	Modal: "components/sheet/sheet",
	Switch: "components/ui/switch",
	Text: "components/ui/text",
	TextInput: "components/ui/text-field, textarea, number-field or smart-text-field",
	ToastAndroid: "the toast host",
};
const NATIVE_MODULES = new Set(["react-native", "react-native-gesture-handler"]);
/** Where our components wrap the system's. */
const WRAPPERS = /^apps\/(?:web\/src\/components\/ui|native\/components\/(?:ui|sheet))\//;

/**
 * The attribute, property, assignment or JSX element a value ends up in, looking through
 * `a ? x : y`, `a && x`, `a ?? x` and parentheses. A condition is not a value.
 */
function ownerOf(node: ts.Node): ts.Node | undefined {
	const { parent } = node;
	if (ts.isJsxExpression(parent) || ts.isParenthesizedExpression(parent)) return ownerOf(parent);
	if (ts.isConditionalExpression(parent)) {
		return parent.condition === node ? undefined : ownerOf(parent);
	}
	if (ts.isBinaryExpression(parent)) {
		switch (parent.operatorToken.kind) {
			case ts.SyntaxKind.EqualsToken:
				return parent;
			case ts.SyntaxKind.AmpersandAmpersandToken:
				return parent.left === node ? undefined : ownerOf(parent);
			case ts.SyntaxKind.BarBarToken:
			case ts.SyntaxKind.QuestionQuestionToken:
				return ownerOf(parent);
			default:
				return undefined;
		}
	}
	return parent;
}

/** `fill` for `fill="…"`, `{ fill: … }` and `ctx.fill = …`. */
function keyOf(owner: ts.Node | undefined, source: ts.SourceFile): string {
	if (!owner) return "";
	if (ts.isJsxAttribute(owner) || ts.isPropertyAssignment(owner)) return owner.name.getText(source);
	if (ts.isBinaryExpression(owner) && ts.isPropertyAccessExpression(owner.left)) {
		return owner.left.name.text;
	}
	return "";
}

/** The words of a string or a template, without the values put into it. */
function wordsOf(node: ts.Node): string | undefined {
	if (ts.isStringLiteralLike(node)) return node.text;
	if (!ts.isTemplateExpression(node)) return undefined;
	return node.head.text + node.templateSpans.map((span) => `\${}${span.literal.text}`).join("");
}

/** The type of an `<input>`; undefined for a hidden one, which nobody sees or uses. */
function inputType(node: ts.JsxOpeningLikeElement, source: ts.SourceFile): string | undefined {
	const attributes = node.attributes.properties.filter(ts.isJsxAttribute);
	const find = (name: string) => attributes.find((a) => a.name.getText(source) === name);
	if (find("hidden")) return undefined;
	const type = find("type")?.initializer;
	// `type={shown ? "text" : "password"}` is a text field too.
	return type && ts.isStringLiteral(type) ? type.text : "text";
}

function lintScript(file: string, code: string, add: Add): void {
	const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
	const web = file.startsWith("apps/web/");
	const wrapper = WRAPPERS.test(file);
	const at = (node: ts.Node) => node.getStart(source);

	const control = (node: ts.Node) => {
		if (!web) {
			if (!ts.isImportDeclaration(node) || !ts.isStringLiteral(node.moduleSpecifier)) return;
			const names = node.importClause?.namedBindings;
			if (!NATIVE_MODULES.has(node.moduleSpecifier.text) || node.importClause?.isTypeOnly) return;
			if (!names || !ts.isNamedImports(names)) return;
			for (const item of names.elements) {
				const name = (item.propertyName ?? item.name).text;
				const own = NATIVE_IMPORTS[name];
				if (own && !item.isTypeOnly) add("control", at(item), name, `use ${own}`);
			}
			return;
		}
		if (
			ts.isCallExpression(node) &&
			/^(?:window|globalThis)\.(?:alert|confirm|prompt)$/.test(node.expression.getText(source))
		) {
			const name = node.expression.getText(source);
			add("control", at(node), name, "use ConfirmDialog, or a toast with Undo");
		}
		if (!ts.isJsxOpeningElement(node) && !ts.isJsxSelfClosingElement(node)) return;
		const tag = node.tagName.getText(source);
		const own = WEB_TAGS[tag];
		if (own) add("control", at(node), `<${tag}>`, `use ${own} of components/ui`);
		if (tag === "input" || tag === "Input") {
			const type = inputType(node, source);
			const field = type && WEB_INPUTS[type];
			if (field && field !== tag) {
				add("control", at(node), `<${tag} type="${type}">`, `use ${field} of components/ui`);
			}
		}
		if (/^[a-z]/.test(tag) && tag !== "iframe") {
			for (const attribute of node.attributes.properties) {
				if (attribute.name?.getText(source) === "title") {
					add("control", at(attribute), `<${tag} title>`, "use Tooltip of components/ui");
				}
			}
		}
	};

	const text = (node: ts.Node, words: string) => {
		if (!LETTER.test(words.replace(/\$\{\}/g, ""))) return;
		const owner = ts.isJsxText(node) ? node.parent : ownerOf(node);
		if (!owner) return;
		// The name on a key is the same in every language.
		if (ts.isJsxElement(owner) && owner.openingElement.tagName.getText(source) === "Kbd") return;
		const named = TEXT_ATTRIBUTES.has(keyOf(owner, source));
		const read =
			ts.isJsxElement(owner) ||
			ts.isJsxFragment(owner) ||
			(ts.isJsxAttribute(owner) && named) ||
			// Options and toasts. An object also holds keys ("nav.today") and classes in there.
			(ts.isPropertyAssignment(owner) && named && /^\p{Lu}/u.test(words));
		if (read) {
			add("text", at(node), words.trim().replace(/\s+/g, " "), "use a key of the i18n catalogs");
		}
	};

	/** Black and white in an SVG mask say what is seen, not in which color. */
	const inMask = (node: ts.Node) =>
		!!ts.findAncestor(
			node,
			(n) => ts.isJsxElement(n) && n.openingElement.tagName.getText(source) === "mask",
		);

	const visit = (node: ts.Node): void => {
		if (!wrapper) control(node);
		if (ts.isJsxText(node)) text(node, node.text.replace(/&#?\w+;/g, ""));
		const words = wordsOf(node);
		if (words !== undefined) {
			const key = keyOf(ownerOf(node), source);
			if (key !== "href" && !inMask(node)) {
				for (const color of colorsIn(words)) add("color", at(node), color, COLOR_HINT);
				if (COLOR_KEY.test(key) && NAMED_COLOR.test(words)) {
					add("color", at(node), words, COLOR_HINT);
				}
			}
			text(node, words);
		}
		ts.forEachChild(node, visit);
	};
	visit(source);
}

const COLOR_HINT = "use a token of @atomic/core/theme";
const colorsIn = (value: string) =>
	COLORS.flatMap((pattern) => [...value.matchAll(pattern)].map(([color]) => color));

function lintCss(code: string, add: Add): void {
	// Blank comments, so the positions after them stay right.
	const css = code.replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, " "));
	for (const pattern of [...COLORS, CSS_NAMED]) {
		for (const match of css.matchAll(pattern)) add("color", match.index, match[0], COLOR_HINT);
	}
}

type Add = (rule: Rule, position: number, text: string, hint: string) => void;

export function lintFile(file: string, code: string): Finding[] {
	const out: Finding[] = [];
	const lineAt = (position: number) => code.slice(0, position).split("\n").length;
	const add: Add = (rule, position, text, hint) =>
		out.push({ rule, file, line: lineAt(position), text, hint, amount: 1 });
	if (file.endsWith(".css")) lintCss(code, add);
	else lintScript(file, code, add);
	const lines = code.trimEnd().split("\n").length;
	if (lines > MAX_LINES) {
		out.push({
			rule: "large-file",
			file,
			line: 1,
			text: "lines",
			hint: `${lines} lines: split it (new files stop at ${MAX_LINES}, a listed one at its entry)`,
			amount: Math.ceil(lines / LINE_STEP) * LINE_STEP,
		});
	}
	return out;
}

const read = (base: Baseline, rule: string, file: string, text: string) =>
	base[rule]?.[file]?.[text] ?? 0;

export function tally(findings: Finding[]): Baseline {
	const out: Baseline = {};
	for (const { rule, file, text, amount } of findings) {
		out[rule] ??= {};
		out[rule][file] ??= {};
		out[rule][file][text] = read(out, rule, file, text) + amount;
	}
	return out;
}

const entries = (base: Baseline) =>
	Object.entries(base).flatMap(([rule, files]) =>
		Object.entries(files).flatMap(([file, texts]) =>
			Object.entries(texts).map(([text, count]) => ({ rule, file, text, count })),
		),
	);

/** `added`: over the baseline. `stale`: entries that allow more than there is. */
export function compare(findings: Finding[], base: Baseline) {
	const now = tally(findings);
	return {
		added: findings.filter(
			({ rule, file, text }) => read(now, rule, file, text) > read(base, rule, file, text),
		),
		stale: entries(base).flatMap(({ rule, file, text, count }) => {
			const left = read(now, rule, file, text);
			// A large file gets shorter a little at a time: only leaving the list counts.
			const fixed = rule === "large-file" ? left === 0 : left < count;
			return fixed ? [`${file}: [${rule}] ${JSON.stringify(text)}: ${count} → ${left}`] : [];
		}),
	};
}

/** The baseline without what was fixed. Nothing goes up or in. */
export function shrink(findings: Finding[], base: Baseline): Baseline {
	const now = tally(findings);
	return tally(
		entries(base).flatMap(({ rule, file, text, count }) => {
			const amount = Math.min(count, read(now, rule, file, text));
			return amount ? [{ rule: rule as Rule, file, text, amount, line: 0, hint: "" }] : [];
		}),
	);
}

function readUi(root: string): Finding[] {
	const patterns = [
		"apps/web/src/**/*.{ts,tsx,css}",
		"apps/native/{app,components,lib}/**/*.{ts,tsx}",
	];
	const files = patterns
		.flatMap((pattern) => [...new Bun.Glob(pattern).scanSync(root)])
		.filter((file) => !/\.(?:gen|d|test)\.tsx?$/.test(file))
		.sort();
	if (files.length < patterns.length) throw new Error("ui-lint: found no UI code to read");
	return files.flatMap((file) => lintFile(file, readFileSync(join(root, file), "utf8")));
}

if (import.meta.main) {
	const path = join(import.meta.dir, "ui-lint-baseline.json");
	const findings = readUi(join(import.meta.dir, ".."));
	const exists = existsSync(path);
	let base: Baseline = exists ? JSON.parse(readFileSync(path, "utf8")) : {};
	if (process.argv.includes("--update")) {
		base = exists ? shrink(findings, base) : tally(findings);
		writeFileSync(path, `${JSON.stringify(base, null, "\t")}\n`);
	}
	const { added, stale } = compare(findings, base);
	for (const { file, line, rule, text, hint } of added) {
		console.error(`${file}:${line}: [${rule}] ${JSON.stringify(text)}: ${hint}`);
	}
	for (const entry of stale) console.error(entry);
	if (added.length) {
		console.error(
			`ui-lint: ${added.length} violation(s) over the baseline. If a text is listed there, every place that has it is shown.`,
		);
	}
	if (stale.length) {
		console.error(
			`ui-lint: ${stale.length} fixed violation(s) still in the baseline: run \`bun run ui:lint --update\` and commit it`,
		);
	}
	if (added.length || stale.length) process.exit(1);
	const counts = Object.entries(base).map(([rule, files]) => {
		const total = entries({ [rule]: files }).reduce((sum, { count }) => sum + count, 0);
		const size = Object.keys(files).length;
		return rule === "large-file" ? `${rule} ${size}` : `${rule} ${total} in ${size} file(s)`;
	});
	console.log(`ui-lint: nothing new. In the baseline: ${counts.join(", ")}`);
}

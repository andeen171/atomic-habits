import { describe, expect, test } from "bun:test";
import { LIB_NAME, MAX_COLUMN, columnSpot, lintDesign, pageSpot } from "../pen-lint";
import { expectedVariables } from "../pen-tokens";

type Doc = Record<string, unknown>;
const page = (name: string, ...children: Doc[]) => ({
	id: `page-${name}`,
	type: "page",
	name,
	children,
});
const box = (id: string, x = 0, y = 0, extra: Doc = {}) => ({
	id,
	type: "frame",
	name: id,
	x,
	y,
	width: 100,
	height: 100,
	...extra,
});

const button = box("btnAA", 0, 0, { reusable: true, children: [{ id: "lblAA", type: "text" }] });
const ring = {
	id: "rngAA",
	type: "variants",
	name: "Habit/Ring",
	x: 200,
	reusable: { state: ["pending", "done"] },
	width: 100,
	height: 100,
	children: [],
};
const row = box("rowAA", 400, 0, {
	reusable: true,
	children: [{ id: "nstAA", type: "ref", ref: "rngAA", variant: { state: "done" } }],
});
const libDoc = (extra: Doc = {}, ...children: Doc[]): Doc => ({
	variables: expectedVariables(),
	themes: { mode: ["light", "dark"], habit: ["ember", "teal"] },
	children: [page("Design System", button, ring, row, ...children)],
	...extra,
});
const leafDoc = (...children: Doc[]): Doc => ({
	imports: { atomic: LIB_NAME },
	children: [page("Web / Today", ...children)],
});
const lint = (lib: Doc, ...leaves: Doc[]) =>
	lintDesign([
		{ name: LIB_NAME, doc: lib },
		...leaves.map((doc) => ({ name: "atomic.pen", doc })),
	]).map((v) => v.message);
const ref = (extra: Doc = {}) => box("useAA", 0, 0, { type: "ref", ref: "atomic:btnAA", ...extra });

describe("lintDesign, library", () => {
	test("a right library passes", () => {
		expect(lint(libDoc())).toEqual([]);
	});

	test("without the library nothing is checked: it says so", () => {
		expect(lintDesign([{ name: "atomic.pen", doc: leafDoc() }])[0]?.message).toBe("not found");
	});

	test("imports, prefixes and tokens that differ from theme.ts fail", () => {
		expect(lint(libDoc({ imports: {} }))).toEqual(["the library imports nothing"]);
		expect(lint(libDoc({}, box("a", 600, 0, { fill: "$atomic:--text" })))).toHaveLength(1);
		const { "--accent": _, ...variables } = expectedVariables();
		expect(lint(libDoc({ variables }))).toHaveLength(1);
	});

	test("an axis named `variant` is not an instance's variant", () => {
		const axis = { ...ring, id: "axsAA", name: "UI/Button", x: 600 };
		expect(lint(libDoc({}, { ...axis, reusable: { variant: ["primary", "ghost"] } }))).toEqual([]);
	});
});

describe("lintDesign, leaf", () => {
	test("prefixed references pass", () => {
		const good = ref({
			fill: "$atomic:--accent",
			theme: { "atomic:mode": "dark" },
			descendants: { "atomic:lblAA": { fill: "$atomic:--text" } },
		});
		expect(lint(libDoc(), leafDoc(good))).toEqual([]);
	});

	test.each([
		["ref", { ref: "btnAA" }],
		["token", { fill: "$--accent" }],
		["descendants", { descendants: { lblAA: { content: "x" } } }],
		["one segment of a path", { descendants: { "atomic:rowAA/nstAA": { opacity: 1 } } }],
		["slot", { slot: ["btnAA"] }],
		["theme axis", { theme: { mode: "dark" } }],
	])("%s without the prefix fails", (_, extra) => {
		expect(lint(libDoc(), leafDoc(ref(extra)))).toHaveLength(1);
	});

	test.each([
		["ref", { ref: "atomic:nopeA" }],
		["token", { fill: "$atomic:--nope" }],
		["theme value", { theme: { "atomic:mode": "sepia" } }],
		["variant", { ref: "atomic:rngAA", variant: { state: "finished" } }],
		["nested variant", { descendants: { "atomic:nstAA": { variant: { state: "finished" } } } }],
	])("%s that doesn't exist fails", (_, extra) => {
		expect(lint(libDoc(), leafDoc(ref(extra)))).toHaveLength(1);
	});

	test("a nested variant that exists passes", () => {
		const over = { "atomic:nstAA": { variant: { state: "pending" } } };
		expect(lint(libDoc(), leafDoc(ref({ ref: "atomic:rowAA", descendants: over })))).toEqual([]);
	});

	test("references to the leaf's own nodes take no prefix", () => {
		const own = box("ownAA", 200, 0, { reusable: true, children: [{ id: "ownBB", type: "text" }] });
		const use = ref({ ref: "ownAA", descendants: { ownBB: { content: "x" } } });
		expect(lint(libDoc(), leafDoc(own, use))).toEqual([]);
	});

	test("a price in a text is not a token", () => {
		expect(lint(libDoc(), leafDoc(box("a", 0, 0, { content: "$10", context: "$--x" })))).toEqual(
			[],
		);
	});

	test("the import is exact, and variables and themes stay in the library", () => {
		expect(lint(libDoc(), { ...leafDoc(), imports: { ds: LIB_NAME } })).toHaveLength(1);
		expect(lint(libDoc(), { ...leafDoc(), variables: {}, themes: {} })).toHaveLength(2);
	});
});

test("a fileToken fails in either file", () => {
	expect(lint(libDoc({ fileToken: "x" }), { ...leafDoc(), fileToken: "x" })).toHaveLength(2);
});

describe("lintDesign, canvas", () => {
	test("top-level names are filled in and unique", () => {
		const nameless = box("a", 0, 0, { name: " " });
		expect(lint(libDoc(), leafDoc(nameless, box("b", 200)))).toHaveLength(1);
		expect(lint(libDoc(), leafDoc(box("b"), box("c", 200, 0, { name: "b" })))).toHaveLength(1);
	});

	test("an overlap fails; edge to edge and another page don't", () => {
		expect(lint(libDoc(), leafDoc(box("a"), box("b", 99)))).toHaveLength(1);
		expect(lint(libDoc(), leafDoc(box("a"), box("b", 100)))).toEqual([]);
		const two = { ...leafDoc(), children: [page("A", box("a")), page("B", box("b"))] };
		expect(lint(libDoc(), two)).toEqual([]);
	});

	test("an instance without a size takes its component's", () => {
		const use = ref({ width: undefined, height: undefined });
		expect(lint(libDoc(), leafDoc(use, box("b", 50, 50)))).toHaveLength(1);
	});

	test("an automatic size only counts where it surely overlaps", () => {
		const auto = box("a", 0, 0, { width: "fit_content", height: "fit_content" });
		expect(lint(libDoc(), leafDoc(auto, box("b", 50)))).toEqual([]);
		expect(lint(libDoc(), leafDoc(auto, box("b")))).toHaveLength(1);
	});
});

describe("spots", () => {
	const doc = leafDoc(box("a"), box("b", 220), box("b2", 220, 220));

	test("a new screen goes to the right of the page", () => {
		expect(pageSpot(doc, "Web / Today")).toEqual({ x: 440, y: 0 });
		expect(pageSpot(leafDoc())).toEqual({ x: 0, y: 0 });
		expect(() => pageSpot(doc, "Nope")).toThrow("Web / Today");
	});

	test("a variant goes under its column", () => {
		expect(columnSpot(doc, "b")).toEqual({ x: 220, y: 440 });
		expect(() => columnSpot(doc, "zzz")).toThrow("zzz");
	});

	test("a column that is too tall is refused", () => {
		const tall = leafDoc(box("a", 0, 0, { height: MAX_COLUMN - 200 }));
		expect(() => columnSpot(tall, "a")).toThrow("new screen");
	});
});

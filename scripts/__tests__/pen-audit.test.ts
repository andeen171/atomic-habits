import { describe, expect, test } from "bun:test";
import { auditPen } from "../pen-audit";

const doc = (...children: unknown[]) => ({ version: "2.28", children }) as never;
const frame = (id: string, ...children: unknown[]) => ({ id, name: id, type: "frame", children });
const text = (id: string, content = "a") => ({ id, type: "text", content });

describe("auditPen", () => {
	test("a clean save reports nothing", () => {
		const d = doc(frame("aaaaa", text("t1")));
		expect(auditPen(d, d)).toEqual({ frames: [], violations: [] });
	});

	test("a removed top-level frame fails, even when declared", () => {
		const before = doc(frame("aaaaa"), frame("bbbbb"));
		const { violations } = auditPen(before, doc(frame("aaaaa")), ["bbbbb"]);
		expect(violations).toEqual(['top-level frame removed: bbbbb "bbbbb"']);
	});

	test("a removed node fails only in a frame that was not declared", () => {
		const before = doc(frame("aaaaa", text("t1"), text("t2")));
		const after = doc(frame("aaaaa", text("t1")));
		expect(auditPen(before, after).violations).toHaveLength(1);
		expect(auditPen(before, after, ["aaaaa"]).violations).toEqual([]);
	});

	test("counts what was added and changed, without failing", () => {
		const { frames, violations } = auditPen(
			doc(frame("aaaaa", text("t1"))),
			doc(frame("aaaaa", text("t1", "b"), text("t2"))),
		);
		// The frame itself changed too: it has one more child.
		expect(frames[0]).toMatchObject({ id: "aaaaa", added: 1, removed: 0, changed: 2 });
		expect(violations).toEqual([]);
	});

	test("the order of the keys is not a change", () => {
		const before = doc(frame("aaaaa", { id: "t1", type: "text", content: "a" }));
		const after = doc(frame("aaaaa", { content: "a", type: "text", id: "t1" }));
		expect(auditPen(before, after).frames).toEqual([]);
	});

	test("finds the nodes inside an instance's overrides", () => {
		const ref = (...children: unknown[]) => ({
			id: "r1",
			type: "ref",
			ref: "atomic:x",
			descendants: { "atomic:rows": { children } },
		});
		const { violations } = auditPen(
			doc(frame("aaaaa", ref(text("t1"), text("t2")))),
			doc(frame("aaaaa", ref(text("t1")))),
		);
		expect(violations).toHaveLength(1);
	});

	test("the frames inside a page are the top level", () => {
		const page = (...children: unknown[]) => doc({ id: "page", type: "page", name: "P", children });
		const { violations } = auditPen(page(frame("aaaaa"), frame("bbbbb")), page(frame("aaaaa")));
		expect(violations).toEqual(['top-level frame removed: bbbbb "bbbbb"']);
	});

	test("a new file has no violations", () => {
		const { frames, violations } = auditPen(null, doc(frame("aaaaa", text("t1"))));
		expect(frames).toHaveLength(1);
		expect(violations).toEqual([]);
	});
});

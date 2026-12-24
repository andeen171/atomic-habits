import { expect, test } from "bun:test";
import { withoutFileToken } from "../pen";

test("only fileToken goes, and the format pen.dev writes stays", () => {
	const doc = { version: "2.28", children: [{ id: "a", name: "fileToken" }] };
	const saved = JSON.stringify({ ...doc, fileToken: "x" }, null, 2);
	expect(withoutFileToken(saved)).toBe(JSON.stringify(doc, null, 2));
	expect(withoutFileToken('{"version":"2.28"}')).toBe('{"version":"2.28"}');
});

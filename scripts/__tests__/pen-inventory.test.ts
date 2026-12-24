import { describe, expect, test } from "bun:test";
import { codeCitations, mapCitations, missingCitations } from "../pen-inventory";

const names = new Map([
	["aB3dE", "UI/Button"],
	["Zz9Yy8", "Today desktop"],
]);

describe("pen-inventory", () => {
	test("reads the ids of a map, and not the words that don't look like one", () => {
		const text = "| `aB3dE` (lib) | UI/Button | — | `components/ui/button.tsx` | `md` is 40px |";
		expect(mapCitations("map", text).map((c) => c.id)).toEqual(["aB3dE"]);
	});

	test("reads the id and the name of a comment", () => {
		const text = '// pen.dev: aB3dE "UI/Button"\nexport function Button() {}';
		expect(codeCitations("button.tsx", text)).toEqual([
			{ where: "button.tsx", id: "aB3dE", name: "UI/Button" },
		]);
	});

	test("an id that was never saved fails", () => {
		expect(missingCitations([{ where: "map", id: "nope1" }], names)).toEqual([
			"map: nope1 is in no .pen file",
		]);
	});

	test("a comment with another node's name fails", () => {
		const cite = (name: string) => [{ where: "today.tsx", id: "Zz9Yy8", name }];
		expect(missingCitations(cite("Today desktop"), names)).toEqual([]);
		expect(missingCitations(cite("Today"), names)).toHaveLength(1);
	});
});

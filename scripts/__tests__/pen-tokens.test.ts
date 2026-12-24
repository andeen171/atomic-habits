import { describe, expect, test } from "bun:test";
import { type PenVariables, expectedVariables, tokenDrift, withOpacity } from "../pen-tokens";

const names = (saved: PenVariables) => [...new Set(tokenDrift(saved).map((d) => d.name))];
const without = (name: string) => {
	const { [name]: _, ...rest } = expectedVariables();
	return rest;
};

describe("expectedVariables", () => {
	test("names the tokens like the web's CSS, in both modes", () => {
		const { "--border-strong": border, "--heat-0": heat } = expectedVariables();
		expect(border?.value).toHaveLength(2);
		expect(heat?.value).toHaveLength(2);
	});

	test("a habit tone has a value for each of the ten colors in each mode", () => {
		expect(expectedVariables()["--habit"]?.value).toHaveLength(20);
	});

	test("every color is hex: pen.dev reads nothing else", () => {
		for (const { type, value } of Object.values(expectedVariables())) {
			if (type !== "color" || !Array.isArray(value)) continue;
			for (const v of value) expect(v.value).toMatch(/^#[0-9a-f]{6}([0-9a-f]{2})?$/i);
		}
	});
});

describe("tokenDrift", () => {
	test("the theme as it is: nothing", () => {
		expect(names(expectedVariables())).toEqual([]);
	});

	test("a changed value, a missing token and a token the theme doesn't have", () => {
		expect(names({ ...expectedVariables(), "--radius-md": { type: "number", value: 13 } })).toEqual(
			["--radius-md"],
		);
		expect(names(without("--accent"))).toEqual(["--accent"]);
		expect(
			names({ ...expectedVariables(), "--brand": { type: "color", value: "#000000" } }),
		).toEqual(["--brand"]);
	});

	test("a change in one mode only", () => {
		const saved = structuredClone(expectedVariables());
		const accent = saved["--accent"]?.value;
		if (Array.isArray(accent) && accent[1]) accent[1].value = "#123456";
		expect(names(saved)).toEqual(["--accent"]);
	});

	test("order, letter case and a full alpha are not drift", () => {
		const saved = structuredClone(expectedVariables());
		const bg = saved["--bg"];
		if (bg && Array.isArray(bg.value)) {
			bg.value = bg.value
				.map((v) => ({ ...v, value: `${String(v.value).toUpperCase()}FF` }))
				.reverse();
		}
		expect(names(saved)).toEqual([]);
	});

	test("an opacity token follows its base", () => {
		const right = withOpacity("--accent/20");
		if (!right) throw new Error("no --accent/20");
		expect(names({ ...expectedVariables(), "--accent/20": right })).toEqual([]);
		const wrong = withOpacity("--accent/25");
		if (!wrong) throw new Error("no --accent/25");
		expect(names({ ...expectedVariables(), "--accent/20": wrong })).toEqual(["--accent/20"]);
	});

	test("the web-only values (`--ui-*`) are exempt", () => {
		expect(
			names({ ...expectedVariables(), "--ui-knob": { type: "color", value: "#FFFFFF" } }),
		).toEqual([]);
	});
});

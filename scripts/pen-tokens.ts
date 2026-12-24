/**
 * pen-tokens: the design library's variables come from `packages/core/src/theme.ts`.
 *
 * `expectedVariables()` turns the theme into pen.dev variables; `tokenDrift()`
 * compares them with the ones saved in `atomic.lib.pen`. `pen:lint` runs it, so a
 * token changed on one side only fails CI.
 *
 * Names are the web's CSS names (`--border-strong`, `--heat-0`). Two theme axes:
 * `mode` (light, dark) and `habit` (the ten habit colors, like `useHabitStyle`).
 * `--accent/20` is the token at 20% opacity (Tailwind's `accent/20`): it is derived
 * from its name. `--ui-*` are the few values the web sets with `dark:` or in CSS
 * (shadows, switch thumb), which theme.ts doesn't have; nothing checks them.
 *
 * `bun scripts/pen-tokens.ts` prints the `SetVariables(…)` call to paste in
 * `execute` after a change in theme.ts.
 */
import {
	fonts,
	habitColor,
	habitColors,
	heatColor,
	palettes,
	radii,
	spacing,
	typeScale,
	withAlpha,
} from "../packages/core/src/theme";

type Scheme = "light" | "dark";
type HabitColor = keyof typeof habitColors;
type Themed = { value: string | number; theme?: Record<string, string> };
export interface PenVariable {
	type: string;
	value: string | number | Themed[];
}
export type PenVariables = Record<string, PenVariable>;

const SCHEMES: Scheme[] = ["light", "dark"];
const HABITS = Object.keys(habitColors) as HabitColor[];

const kebab = (key: string) => key.replace(/[A-Z0-9]+/g, (m) => `-${m.toLowerCase()}`);

/** `rgba(r, g, b, a)` → `#RRGGBBAA`: pen.dev only reads hex. */
function hex(color: string): string {
	const rgba = color
		.match(/^rgba?\(([^)]+)\)$/)?.[1]
		?.split(/[\s,/]+/)
		.map(Number);
	if (!rgba) return color;
	const [r = 0, g = 0, b = 0, a = 1] = rgba;
	const rgb = [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("");
	return withAlpha(`#${rgb}`, a);
}

const byMode = (of: (scheme: Scheme) => string): PenVariable => ({
	type: "color",
	value: SCHEMES.map((mode) => ({ value: hex(of(mode)), theme: { mode } })),
});

const byHabit = (of: (color: HabitColor, scheme: Scheme) => string): PenVariable => ({
	type: "color",
	value: HABITS.flatMap((habit) =>
		SCHEMES.map((mode) => ({ value: of(habit, mode), theme: { mode, habit } })),
	),
});

export function expectedVariables(): PenVariables {
	const out: PenVariables = {};
	for (const key of Object.keys(palettes.light) as (keyof typeof palettes.light)[]) {
		out[`--${kebab(key)}`] = byMode((scheme) => palettes[scheme][key]);
	}
	const tone = (key: "fill" | "text" | "soft" | "softer" | "on" | "onText") =>
		byHabit((color, scheme) => habitColor(color, scheme)[key]);
	out["--habit"] = tone("fill");
	out["--habit-text"] = tone("text");
	out["--habit-soft"] = tone("soft");
	out["--habit-softer"] = tone("softer");
	out["--habit-on"] = tone("on");
	out["--habit-on-text"] = tone("onText");
	for (const level of [1, 2, 3, 4]) {
		out[`--habit-heat-${level}`] = byHabit((color, scheme) => heatColor(color, level, scheme));
	}
	for (const [key, value] of Object.entries(radii)) {
		out[`--radius-${key}`] = { type: "number", value };
	}
	for (const [key, value] of Object.entries(spacing)) {
		out[`--space-${key}`] = { type: "number", value };
	}
	for (const [key, { size, line }] of Object.entries(typeScale)) {
		out[`--text-size-${key}`] = { type: "number", value: size };
		// pen.dev's line height is a multiple of the font size.
		out[`--text-line-${key}`] = { type: "number", value: Number((line / size).toFixed(4)) };
	}
	for (const [key, value] of Object.entries(fonts)) {
		out[`--font-${key}`] = { type: "string", value };
	}
	return out;
}

const OPACITY_NAME = /^(--[\w-]+)\/(\d+)$/;

/** `--accent/20` → the variable, derived from `--accent`. */
export function withOpacity(name: string, base = expectedVariables()): PenVariable | undefined {
	const [, token = "", percent] = name.match(OPACITY_NAME) ?? [];
	const variable = base[token];
	if (variable?.type !== "color" || !Array.isArray(variable.value)) return undefined;
	return {
		type: "color",
		value: variable.value.map((v) => ({
			...v,
			value: withAlpha(String(v.value), Number(percent) / 100),
		})),
	};
}

/** One string per themed value, so order, letter case and number noise don't count. */
function flat(variable: PenVariable | undefined): Map<string, string> {
	const values = Array.isArray(variable?.value)
		? variable.value
		: [{ value: variable?.value ?? "" } as Themed];
	return new Map(
		values.map(({ value, theme = {} }) => [
			Object.entries(theme)
				.sort(([a], [b]) => a.localeCompare(b))
				.map((axis) => axis.join("="))
				.join(" "),
			typeof value === "number"
				? value.toFixed(3)
				: // `#RRGGBBFF` is `#RRGGBB`.
					value
						.toLowerCase()
						.replace(/^(#[0-9a-f]{6})ff$/, "$1"),
		]),
	);
}

export interface Drift {
	name: string;
	message: string;
}

export function tokenDrift(saved: PenVariables): Drift[] {
	const expected = expectedVariables();
	const out: Drift[] = [];
	for (const name of new Set([...Object.keys(expected), ...Object.keys(saved)])) {
		if (name.startsWith("--ui-")) continue;
		const want = expected[name] ?? withOpacity(name, expected);
		const have = saved[name];
		if (!want) {
			out.push({
				name,
				message: "is not in theme.ts (rename it to --ui-… if the web's CSS sets it)",
			});
			continue;
		}
		if (!have) {
			out.push({ name, message: "is in theme.ts and missing in the library" });
			continue;
		}
		const a = flat(want);
		const b = flat(have);
		for (const theme of new Set([...a.keys(), ...b.keys()])) {
			if (a.get(theme) !== b.get(theme)) {
				out.push({
					name,
					message: `${theme ? `(${theme}) ` : ""}is ${b.get(theme) ?? "missing"} in the library and ${a.get(theme) ?? "missing"} in theme.ts`,
				});
			}
		}
	}
	return out;
}

if (import.meta.main) {
	console.log(`SetVariables(${JSON.stringify(expectedVariables())})`);
}

import { describe, expect, test } from "bun:test";
import { type Rule, compare, lintFile, shrink, tally } from "../ui-lint";

const WEB = "apps/web/src/components/today/card.tsx";
const NATIVE = "apps/native/components/today/card.tsx";
const lint = (rule: Rule, code: string, file = WEB) =>
	lintFile(file, code)
		.filter((f) => f.rule === rule)
		.map((f) => f.text);

describe("color", () => {
	test.each([
		['const s = { backgroundColor: "#FFFFFF" };', "#FFFFFF"],
		['<X color="#fff8" />', "#fff8"],
		['const s = "rgba(0, 0, 0, 0.6)";', "rgba(0, 0, 0, 0.6)"],
		['const s = "oklch(62% 0.2 40)";', "oklch(62% 0.2 40)"],
		["const s = `linear-gradient(#000 ${n}px)`;", "#000"],
		['<div className="p-2 shadow-[0_0_0_1px_rgba(0,0,0,0.3)]" />', "rgba(0,0,0,0.3)"],
		['<div className="hover:bg-black/60 p-2" />', "bg-black/60"],
		['<div className="text-red-500" />', "text-red-500"],
		['<X color={on ? "white" : colors.text} />', "white"],
		['ctx.fillStyle = "black";', "black"],
	])("catches %s", (code, found) => {
		expect(lint("color", code)).toEqual([found]);
	});

	test.each([
		"const s = { color: colors.text, fill: habitColor(c, scheme).fill };",
		'<div className="bg-surface text-ink border-line-strong" style={{ color: "var(--accent)" }} />',
		'const s = "rgb(var(--shadow) / 0.5)";',
		"const s = `rgba(${r}, ${g}, ${b}, 0.4)`;",
		'<X color="transparent" fill="none" stroke="currentColor" />',
		'<a href="#add">x</a>',
		'const s = ["url(#fade)", "https://x.dev/#abc", "&#123;", "#facade-of-stone"];',
		'const habit = { color: "ember", name: "white" };',
		"// was #FFFFFF",
		'<mask id="m"><path fill="white" /></mask>',
	])("lets %s pass", (code) => {
		expect(lint("color", code)).toEqual([]);
	});

	test("reads CSS, without its comments", () => {
		const css =
			"/* #fff\n */\n.a { color: white; --s: 0 1px rgb(27 24 20 / 0.04); }\n.b { color: var(--text); }";
		const found = lintFile("apps/web/src/styles/index.css", css);
		expect(found.map((f) => [f.text, f.line])).toEqual([
			["rgb(27 24 20 / 0.04)", 3],
			["white", 3],
		]);
	});
});

describe("text", () => {
	test.each([
		["<p>Saved to your device</p>", "Saved to your device"],
		["<p>{n} reps left</p>", "reps left"],
		['<p>{ok ? "Saved" : t("saving")}</p>', "Saved"],
		['<p>{busy && "Olá"}</p>', "Olá"],
		["<Text>{`${n} km`}</Text>", "${} km"],
		['<button aria-label="Close" />', "Close"],
		['<Field placeholder={name ?? "Your name"} />', "Your name"],
		['<X accessibilityLabel="Close" />', "Close"],
		['toast({ title: "Saved" });', "Saved"],
	])("catches %s", (code, found) => {
		expect(lint("text", code)).toEqual([found]);
	});

	test.each([
		'<p>{t("today.title")}</p>',
		"<p>{count} · {total}%</p>",
		"<p>&nbsp;🌱 — 100</p>",
		'<X aria-label={t("close")} title={`${day} · ${state}`} />',
		'<X id="Close" className="Card" testID="Row" />',
		'<p>{kind === "Build" ? a : b}</p>',
		"<Kbd>Esc</Kbd>",
		'const tab = { label: "nav.today", title: "font-medium" };',
	])("lets %s pass", (code) => {
		expect(lint("text", code)).toEqual([]);
	});
});

describe("control", () => {
	test.each([
		["<textarea />", "<textarea>"],
		["<dialog open />", "<dialog>"],
		["<progress />", "<progress>"],
		['<input type="date" />', '<input type="date">'],
		["<input value={v} />", '<input type="text">'],
		['<input type={shown ? "text" : "password"} />', '<input type="text">'],
		['<Input type="time" />', '<Input type="time">'],
		['<li title={t("done")} />', "<li title>"],
		['window.confirm(t("sure"));', "window.confirm"],
	])("web: catches %s", (code, found) => {
		expect(lint("control", code)).toEqual([found]);
	});

	test.each([
		"<Textarea />",
		"<Input value={v} />",
		"<select />",
		'<input type="radio" />',
		'<input type="file" />',
		'<input type="text" name="username" hidden readOnly />',
		'<Section title={t("day")} />',
		"<iframe title={name} />",
		"confirm.open();",
	])("web: lets %s pass", (code) => {
		expect(lint("control", code)).toEqual([]);
	});

	test("native: catches an import React Native has and we have too, renamed or not", () => {
		const code = 'import { Alert, Switch as RNSwitch, View } from "react-native";';
		expect(lint("control", code, NATIVE)).toEqual(["Alert", "Switch"]);
	});

	test("native: lets types, our own components and controls we don't have pass", () => {
		const code = `import { Pressable, type TextInput, View } from "react-native";
import type { Text } from "react-native";
import { Switch } from "@/components/ui/switch";`;
		expect(lint("control", code, NATIVE)).toEqual([]);
	});

	test("the component that wraps the control may use it", () => {
		const code = 'import { TextInput } from "react-native";';
		expect(lint("control", code, "apps/native/components/ui/text-field.tsx")).toEqual([]);
		expect(lint("control", "<textarea />", "apps/web/src/components/ui/textarea.tsx")).toEqual([]);
	});
});

const lines = (n: number) => "const a = 1;\n".repeat(n);

describe("large-file", () => {
	test("500 lines pass, 501 don't", () => {
		expect(lintFile(WEB, lines(500))).toEqual([]);
		expect(lint("large-file", lines(501))).toEqual(["lines"]);
	});

	test("a listed file has room up to the next hundred, and only leaves when it is small", () => {
		const base = tally(lintFile(WEB, lines(640)));
		const ok = { added: [], stale: [] };
		expect(compare(lintFile(WEB, lines(700)), base)).toEqual(ok);
		expect(compare(lintFile(WEB, lines(510)), base)).toEqual(ok);
		expect(compare(lintFile(WEB, lines(701)), base).added).toHaveLength(1);
		expect(compare(lintFile(WEB, lines(400)), base).stale).toHaveLength(1);
	});
});

describe("baseline", () => {
	const one = '<X color="#fff" />;';
	const base = tally(lintFile(WEB, one));

	test("a violation that moved to another line is the same one", () => {
		expect(compare(lintFile(WEB, `\n\n\n${one}`), base)).toEqual({ added: [], stale: [] });
	});

	test("one more of the same, another one, and the same in another file are new", () => {
		expect(compare(lintFile(WEB, one + one), base).added).toHaveLength(2);
		expect(compare(lintFile(WEB, `${one}<X color="#000" />`), base).added).toHaveLength(1);
		const other = [...lintFile(WEB, one), ...lintFile(NATIVE, one)];
		expect(compare(other, base).added.map((f) => f.file)).toEqual([NATIVE]);
	});

	test("a fixed violation that is still listed is stale", () => {
		expect(compare([], base).stale).toEqual([`${WEB}: [color] "#fff": 1 → 0`]);
		const two = tally(lintFile(WEB, one + one));
		expect(compare(lintFile(WEB, one), two).stale).toEqual([`${WEB}: [color] "#fff": 2 → 1`]);
	});

	test("shrink drops what was fixed and never adds", () => {
		expect(shrink([], base)).toEqual({});
		expect(shrink(lintFile(WEB, `${one}${one}<X color="#000" />`), base)).toEqual(base);
	});
});

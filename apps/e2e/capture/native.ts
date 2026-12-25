/**
 * Screenshots of the Android app, on an emulator with the standalone APK installed.
 * How to run it, and what it changes on the emulator: ../README.md, "The Android app".
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { type Locale, type Translator, createTranslator } from "@atomic/core";
import sharp from "sharp";
import { NOW } from "../app";
import { SCREENS } from "./screens";

const APP = "dev.andeen.atomic";
const WIDTH = 390;
const HEIGHT = 844;
/** Pixels per dp. At 1 the app drops the last word of some texts, which no phone does. */
const SCALE = 2;
/** In dp. The emulator allows a window three times its real height (1600 px). */
const TALL = 2350;

const SETS: Record<string, { locale: Locale; theme: "light" | "dark" }> = {
	"native-en-light": { locale: "en", theme: "light" },
	"native-pt-BR-dark": { locale: "pt-BR", theme: "dark" },
};

/** Arguments of one `agent-device` command. */
type Step = string[];

interface NativeScreen {
	/** The id of the web screen it matches, when there is one. */
	id: string;
	route: string;
	/** Defaults to the text of the web screen. */
	state?: string;
	data: "new" | "empty" | "sample";
	now?: string;
	open?: (t: Translator) => Step[];
	/** A sheet keeps the size of the phone; a page grows to show all of itself. */
	layer?: true;
	/** Never still (a toast, a running timer): one shot, with no waiting. */
	moving?: true;
	/** Leaves data behind: the next screen starts over. */
	dirty?: true;
}

const press = (id: string): Step => ["press", `id="${id}"`];
const pressLabel = (label: string): Step => ["press", `label="${label}"`];
const hold = (id: string): Step => ["longpress", `id="${id}"`];
const fill = (id: string, text: string): Step => ["fill", `id="${id}"`, text];
const habitId = (key: string) => `demo-habit-${key}`;

const steps = (count: number) =>
	Array.from({ length: count }, (_, i): Step[] => [
		press("onboarding-next"),
		...(i === 2 ? [fill("onboarding-name", "Alex")] : []),
		...(i === 3 ? [press("identity-reader"), press("identity-mindful")] : []),
	]).flat();

const onboarding: NativeScreen[] = [
	"1-welcome",
	"2-compound",
	"3-systems",
	"4-name",
	"5-identities",
	"6-habits",
	"7-ready",
].map((name, i) => ({
	id: `onboarding-${name}`,
	route: "",
	data: "new",
	// The steps with a list grow; the others center their content.
	layer: i === 4 || i === 5 ? undefined : true,
	open: () => steps(i),
}));

const page = (id: string, route: string, extra: Partial<NativeScreen> = {}): NativeScreen => ({
	id,
	route,
	data: "sample",
	...extra,
});
const sheet = (
	id: string,
	route: string,
	open: NativeScreen["open"],
	extra: Partial<NativeScreen> = {},
) => page(id, route, { open, layer: true, ...extra });

/** Today's banners land at a different height on each launch. Folding the principle puts them in place. */
const settled: Step[] = [
	press("principle-hide"),
	["wait", "stable"],
	press("principle-show"),
	["wait", "stable"],
];

const NATIVE: NativeScreen[] = [
	...onboarding,
	...["today", "habits", "tasks", "you", "journal", "identity", "insights", "scorecard"].map(
		(name) => page(`${name}-empty`, name === "today" ? "" : name, { data: "empty" }),
	),
	page("habit-new-error", "habit/editor", {
		data: "empty",
		open: () => [press("editor-next"), press("editor-next")],
	}),

	page("today-level-up", "", { now: "2026-11-03T10:00:00-03:00", open: () => settled }),
	page("today-month-behind", "", { now: "2026-10-28T10:00:00-03:00", open: () => settled }),

	page("today", "", { open: () => settled }),
	page("today-past-day", "", {
		open: (t) => [
			...settled,
			press("week-day-2026-10-13"),
			["wait", "text", t.t("today.backToToday")],
			...settled,
		],
	}),
	sheet("today-habit-menu", "", () => [hold(`habit-row-${habitId("water")}`)]),
	sheet("create-sheet", "", () => [press("tab-create")]),
	...[
		["expenses", "log-expense"],
		["read", "log-reading"],
		["workout", "log-workout"],
		["pushUps", "log-amount"],
		["vegetables", "log-photo"],
		["plan", "log-plan"],
		["call", "log-connection"],
		["sleep", "log-sleep"],
		["doomscroll", "log-slip"],
	].map(([key, id]) =>
		sheet(id as string, "", () => [press(`habit-ring-${habitId(key as string)}`)]),
	),
	sheet("habit-note", "", () => [hold(`habit-row-${habitId("water")}`), press("action-note")]),
	sheet(
		"habit-day-entries",
		"",
		() => [hold(`habit-row-${habitId("workout")}`), press("action-entries")],
		{ state: "Entries of a tracker habit on one day" },
	),

	page("habits", "habits"),
	page("habits-break", "habits", {
		open: (t) => [["press", `label="${t.t("habits.filter.break")}" hittable=true`]],
	}),
	...[
		"read",
		"meditate",
		"journal",
		"expenses",
		"workout",
		"pushUps",
		"vegetables",
		"plan",
		"call",
		"sleep",
		"water",
		"doomscroll",
	].map((key) => page(`habit-${key.toLowerCase()}`, `habit/${habitId(key)}`)),
	sheet("habit-menu", `habit/${habitId("read")}`, () => [press("detail-menu")]),
	sheet("habit-book", `habit/${habitId("read")}`, () => [press("shelf-add-book")]),
	sheet("habit-blueprint-slot", `habit/${habitId("water")}`, () => [press("blueprint-fill-next")]),
	sheet("habit-tracker-settings", `habit/${habitId("expenses")}`, () => [
		press("detail-menu"),
		press("action-tracker-settings"),
	]),
	sheet("habit-attach-tracker", `habit/${habitId("water")}`, () => [
		press("detail-menu"),
		press("action-tracker-attach"),
	]),
	sheet("habit-log-amount", `habit/${habitId("water")}`, () => [press("detail-log-amount")]),
	sheet("habit-delete", `habit/${habitId("read")}`, () => [
		press("detail-menu"),
		press("action-delete"),
	]),
	page("timer", `habit/timer?id=${habitId("meditate")}`, { layer: true }),

	...["identity", "what", "obvious", "easy", "satisfying", "review"].map((name, i) =>
		page(`habit-new-${i + 1}-${name}`, "habit/editor?template=read", {
			open: () => Array.from({ length: i }, () => press("editor-next")),
		}),
	),
	page("habit-new-break", "habit/editor?kind=break", {
		open: (t) => [pressLabel(t.t("form.quick"))],
	}),
	page("habit-edit", `habit/editor?id=${habitId("read")}`),
	page("habit-edit-icon", `habit/editor?id=${habitId("read")}`, {
		open: () => [["scroll", "bottom"], press("editor-look"), ["scroll", "top"]],
	}),

	page("tasks", "tasks"),
	sheet("tasks-repeat-menu", "tasks", () => [press("repeat-chip")]),
	sheet("tasks-repeat-custom", "tasks", () => [
		press("repeat-chip"),
		press("repeat-preset-custom"),
	]),
	sheet("tasks-date-picker", "tasks", () => [press("date-chip-pick")]),
	sheet("task-new", "tasks", () => [press("tab-create"), press("create-task")]),
	sheet("task-edit", "tasks", () => [press("task-row-demo-task-3")]),
	sheet("task-series", "tasks", () => [press("task-row-demo-task-7")]),

	page("journal", "journal"),
	page("journal-no-results", "journal", {
		open: () => [press("journal-search"), fill("journal-search-input", "zzz")],
	}),
	sheet("journal-filter-habit", "journal", () => [press("journal-filter-habit")], {
		state: "Filtering the timeline by habit",
	}),
	page("journal-new", "journal/editor"),
	page("journal-new-pick-habit", "journal/editor?kind=contract"),
	...[
		["evidence", "&identityId=demo-identity-reader"],
		["awareness", ""],
		["recovery", `&habitId=${habitId("pushUps")}`],
		["checkin", `&habitId=${habitId("read")}`],
		["contract", `&habitId=${habitId("workout")}`],
		["belief", ""],
		["review", "&scope=week"],
		["integrity", ""],
		["note", ""],
	].map(([kind, query]) => page(`journal-new-${kind}`, `journal/editor?kind=${kind}${query}`)),
	page("journal-entry-contract", "journal/editor?id=demo-journal-5"),
	page("journal-entry-review", "journal/editor?id=demo-journal-7"),

	page("identity", "identity"),
	sheet("identity-menu", "identity", () => [press("identity-menu-demo-identity-reader")], {
		state: "Actions of an identity",
	}),
	sheet("identity-edit", "identity", () => [
		press("identity-menu-demo-identity-reader"),
		press("action-edit"),
	]),
	sheet("identity-delete", "identity", () => [
		press("identity-menu-demo-identity-reader"),
		press("action-delete"),
	]),
	sheet(
		"identity-evidence",
		"identity",
		() => [press("identity-add-evidence-demo-identity-reader")],
		{ state: "Adding evidence from an identity card" },
	),
	page("insights", "insights"),
	page("insights-year", "insights", {
		open: (t) => [pressLabel(t.t("insights.range.365"))],
	}),
	page("scorecard", "scorecard"),
	page("you", "you"),
	page("settings", "settings"),
	sheet("settings-reset", "settings", () => [press("settings-reset")]),
	sheet("settings-demo", "settings", () => [press("settings-demo")], {
		state: "Confirming the sample data, which replaces everything",
	}),
	sheet("four-laws", "settings", (t) => [pressLabel(t.t("form.advanced"))]),
	page("not-found", "nowhere"),
	page("account-signed-out", "account"),
	sheet("auth-sign-in", "account", () => [press("account-sign-in")]),
	sheet("auth-sign-up", "account", () => [press("account-sign-up")]),
	sheet("auth-self-hosted", "account", () => [press("account-server-change")]),

	// The ones that write something go last.
	page("write", `habit/write?id=${habitId("journal")}`, {
		layer: true,
		dirty: true,
		open: (t) => [fill("write-page", t.t("journal.example.note.text"))],
	}),
	page("timer-running", `habit/timer?id=${habitId("meditate")}`, {
		layer: true,
		moving: true,
		dirty: true,
		open: () => [press("timer-start"), ["wait", "20000"]],
	}),
	page("today-toast", "", {
		layer: true,
		moving: true,
		dirty: true,
		open: () => [...settled, hold(`habit-row-${habitId("expenses")}`), press("action-none")],
	}),
];

const agentDevice = process.env.AGENT_DEVICE ?? "agent-device";
const run = (command: string, args: string[]) =>
	execFileSync(command, args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
const device = (...args: string[]) => run(agentDevice, args);
const shell = (...args: string[]) => run("adb", ["shell", ...args]);
const resize = (height: number) => {
	shell("wm", "size", `${WIDTH * SCALE}x${height * SCALE}`);
	shell("wm", "density", String(160 * SCALE));
};
const setClock = (now: string | undefined) =>
	shell("cmd", "alarm", "set-time", String(new Date(now ?? NOW).getTime()));

const screensDir = path.join(import.meta.dirname, "../screens");
const shotFile = path.join(import.meta.dirname, "../dist/native-shot.png");

function shot() {
	device("screenshot", shotFile);
	return readFileSync(shotFile);
}

/** Waits for two equal frames. */
function stillFrame(id: string) {
	let last = shot();
	for (let i = 0; i < 8; i++) {
		const next = shot();
		if (next.equals(last)) return last;
		last = next;
	}
	console.warn(`${id}: the screen never stops moving`);
	return last;
}

const pixels = async (png: Buffer) => {
	const { data, info } = await sharp(png).raw().toBuffer({ resolveWithObject: true });
	const stride = info.width * info.channels;
	return {
		height: info.height,
		channels: info.channels,
		rows: (y: number, count = 1) => data.subarray(y * stride, (y + count) * stride),
	};
};

/** The height without the empty band between the end of the page and what is fixed to the bottom. */
async function usedHeight(png: Buffer) {
	const { height, channels, rows } = await pixels(png);
	let longest = 0;
	let current = 0;
	for (let y = 1; y < height; y++) {
		const row = rows(y);
		// One color from side to side, or the bars of a chart would count as empty.
		const plain = row.subarray(channels).equals(row.subarray(0, -channels));
		current = plain && row.equals(rows(y - 1)) ? current + 1 : 0;
		longest = Math.max(longest, current);
	}
	// 28 is the space a screen leaves under its content. Without a band, the page is taller.
	if (longest < 60 * SCALE) return null;
	return Math.max(HEIGHT, Math.ceil((height - longest) / SCALE) + 28);
}

/** A page taller than the tallest window: one shot per scroll, joined where they overlap. */
async function joinedPage(top: Buffer, id: string) {
	// Under the fixed header and the law headers that stick to it.
	const probe = 300 * SCALE;
	// Tall enough to tell apart two cards with the same layout.
	const band = 400 * SCALE;
	const parts = [{ input: top, left: 0, top: 0 }];
	let last = top;
	let offset = 0;
	let stuck = 0;
	while (stuck < 2) {
		// A chart under the finger can take the gesture: try again along the edge of the screen.
		if (stuck) device("swipe", "8", `${TALL * SCALE * 0.6}`, "8", `${TALL * SCALE * 0.5}`);
		else device("scroll", "down", "0.5");
		const next = stillFrame(id);
		const [a, b] = [await pixels(last), await pixels(next)];
		const wanted = b.rows(probe, band);
		// The closest rows, not equal ones: the scroll can stop between two pixels.
		let best = { y: probe, off: Number.POSITIVE_INFINITY };
		for (let y = probe; y <= a.height - band; y++) {
			const rows = a.rows(y, band);
			let off = 0;
			for (let i = 0; i < rows.length && off < best.off; i += 7) {
				if (Math.abs((rows[i] as number) - (wanted[i] as number)) > 24) off++;
			}
			if (off < best.off) best = { y, off };
		}
		if (best.off > wanted.length / 7 / 30) throw new Error("two shots of the page do not overlap");
		if (best.y - probe < SCALE) {
			stuck++;
			continue;
		}
		stuck = 0;
		offset += best.y - probe;
		const rest = { left: 0, top: probe, width: WIDTH * SCALE, height: b.height - probe };
		const input = await sharp(next).extract(rest).toBuffer();
		parts.push({ input, left: 0, top: offset + probe });
		last = next;
	}
	const height = offset + TALL * SCALE;
	return sharp({
		create: { width: WIDTH * SCALE, height, channels: 3, background: "#000" },
	})
		.composite(parts)
		.png()
		.toBuffer();
}

/** Starts from a clean install, with the data the screen needs. */
function prepare(screen: NativeScreen) {
	resize(HEIGHT);
	device("settings", "clear-app-state", APP);
	setClock(screen.now);
	if (screen.data === "new") return;
	device("open", APP, "--relaunch", "--no-snapshot");
	device("wait", 'id="onboarding-skip"', "15000");
	device(...press(screen.data === "empty" ? "onboarding-skip" : "onboarding-explore"));
	device("wait", 'id="tab-create"', "15000");
}

/** Launches the app on the screen, in a window of this height. */
function launch(screen: NativeScreen, height: number, t: Translator, retry = true) {
	setClock(screen.now);
	resize(height);
	// The app starts once the window has its new size.
	device("wait", "2000");
	const url = screen.route ? [`atomic://${screen.route}`] : [];
	device("open", APP, ...url, "--relaunch", "--no-snapshot");
	device("wait", "stable");
	// Now and then the app fails to read its database and covers the page with a warning.
	if (retry && device("snapshot").includes(t.t("sync.persistError"))) {
		console.warn(`${screen.id}: launched again, the app could not read its data`);
		return launch(screen, height, t, false);
	}
	const steps = screen.open?.(t) ?? [];
	for (const [i, step] of steps.entries()) {
		// A toast does not survive a resize after the tap that shows it.
		if (screen.moving && i === steps.length - 1) resize(HEIGHT);
		device(...step);
	}
	// Past the sheet that closes, before the toast does.
	if (screen.moving) device("wait", "1200");
}

async function capture(screen: NativeScreen, set: string, t: Translator) {
	// Tall also for a sheet: only what is on the screen can be tapped.
	launch(screen, TALL, t);
	if (screen.layer && !screen.moving) resize(HEIGHT);
	let png: Buffer = screen.moving ? shot() : stillFrame(screen.id);
	if (!screen.layer) {
		const height = await usedHeight(png);
		// Launched again: after a resize, cards that animate their layout stay where they were.
		if (height) launch(screen, height, t);
		png = height ? stillFrame(screen.id) : await joinedPage(png, screen.id);
	}
	// Same palette as the web pictures.
	await sharp(png)
		.resize({ width: WIDTH })
		.png({ palette: true, dither: 0, compressionLevel: 9 })
		.toFile(path.join(screensDir, set, `${screen.id}.png`));
}

function writeManifest() {
	const screens = NATIVE.map(({ id, route, state, data, now }) => ({
		id,
		route: `/${route}`,
		state: state ?? SCREENS.find((screen) => screen.id === id)?.state,
		data,
		now: now ?? NOW.toISOString(),
		files: Object.keys(SETS)
			.map((set) => ({ set, file: `${set}/${id}.png` }))
			.filter(({ file }) => existsSync(path.join(screensDir, file)))
			.map(({ set, file }) => {
				const png = readFileSync(path.join(screensDir, file));
				return { set, file, width: png.readUInt32BE(16), height: png.readUInt32BE(20) };
			}),
	}));
	const viewport = { width: WIDTH, height: HEIGHT };
	const sets = Object.fromEntries(
		Object.entries(SETS).map(([name, set]) => [name, { viewport, ...set }]),
	);
	writeFileSync(
		path.join(screensDir, "native-manifest.json"),
		`${JSON.stringify({ sets, screens }, null, "\t")}\n`,
	);
}

const [setName = "", only] = process.argv.slice(2);
const set = SETS[setName];
if (!set) throw new Error(`Usage: bun capture/native.ts <${Object.keys(SETS).join("|")}> [regex]`);

mkdirSync(path.join(screensDir, setName), { recursive: true });
mkdirSync(path.dirname(shotFile), { recursive: true });
const settings = { auto_time: "0", hide_error_dialogs: "1", sysui_demo_allowed: "1" };
for (const [key, value] of Object.entries(settings)) shell("settings", "put", "global", key, value);
/** Android's demo mode: a fixed status bar, without notifications. */
const statusBar = (...args: string[]) =>
	shell("am", "broadcast", "-a", "com.android.systemui.demo", "-e", "command", ...args);
const failed: string[] = [];
try {
	device("open", APP, "--no-snapshot");
	device("settings", "appearance", set.theme);
	device("settings", "locale", set.locale === "en" ? "en-US" : set.locale);
	// After the theme and the language: a change of those draws the status bar again.
	device("wait", "2000");
	statusBar("enter");
	statusBar("clock", "-e", "hhmm", "1000");
	statusBar("notifications", "-e", "visible", "false");
	statusBar("battery", "-e", "level", "100", "-e", "plugged", "false");
	statusBar(
		"network",
		"-e",
		"wifi",
		"show",
		"-e",
		"level",
		"4",
		"-e",
		"fully",
		"true",
		"-e",
		"mobile",
		"hide",
	);
	const t = createTranslator(set.locale);
	let ready = "";
	for (const screen of NATIVE.filter(({ id }) => !only || new RegExp(only).test(id))) {
		try {
			const needs = `${screen.data} ${screen.now}`;
			if (needs !== ready || screen.data === "new") prepare(screen);
			ready = screen.dirty ? "" : needs;
			await capture(screen, setName, t);
			console.log(screen.id);
		} catch (error) {
			ready = "";
			failed.push(screen.id);
			console.error(`${screen.id}: ${error instanceof Error ? error.message : error}`);
		}
	}
} finally {
	shell("wm", "size", "reset");
	shell("wm", "density", "reset");
	statusBar("exit");
	shell("settings", "delete", "global", "hide_error_dialogs");
	shell("settings", "put", "global", "sysui_demo_allowed", "0");
	shell("settings", "put", "global", "auto_time", "1");
	writeManifest();
}
if (failed.length) throw new Error(`Not captured: ${failed.join(", ")}`);

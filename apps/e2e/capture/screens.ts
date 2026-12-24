import type { Translator } from "@atomic/core";
import { type Page, expect } from "@playwright/test";
import { NOW } from "../app";

/** What is on the device when the screen opens. */
export type Data =
	/** First launch: the app is at the onboarding. */
	| "new"
	/** Onboarding skipped, nothing created. */
	| "empty"
	/** The sample data of `packages/core/src/demo.ts`. */
	| "sample"
	/** The sample data, signed in to the local sync server. */
	| "account"
	/** The sample data on another device, signing in to that same account. */
	| "second-device";

export interface Context {
	page: Page;
	t: Translator;
	/** Strings that only apps/web has (`apps/web/src/lib/messages.ts`). */
	web: { create: string };
}

export interface Screen {
	/** File name. Other tools refer to it: rename with care. */
	id: string;
	/** Hash route, as in the address bar after `/#`. */
	route: string;
	/** What the picture shows, for whoever reads the manifest. */
	state: string;
	data: Data;
	/** Clicks from the route to the state. */
	open?(context: Context): Promise<void>;
	/** Also captured in the variant sets. */
	variants?: true;
	/** The screen exists in one layout only. */
	only?: "desktop" | "mobile";
	/** Another "now", for what shows up on some days only. */
	now?: string;
	/** The toast is the point of this capture; elsewhere it is hidden. */
	toast?: true;
}

const button = ({ page }: Context, name: string | RegExp) =>
	page.getByRole("button", { name, exact: typeof name === "string" }).first();

/** The row of a habit on Today: the smallest box with both its link and its ring. */
const habitRow = ({ page }: Context, key: string) =>
	page
		.locator("main div")
		.filter({ has: page.locator(`a[href$="/habits/demo-habit-${key}"]`) })
		.filter({ has: page.getByRole("button") })
		.last();

const openHabitMenu = async (c: Context, key: string) => {
	await habitRow(c, key).click({ button: "right" });
	await c.page.getByRole("menu").waitFor();
};

/** The ring of a habit on Today opens its composer. */
const logFromToday = (key: string) => async (c: Context) => {
	await habitRow(c, key).getByRole("button").first().click();
	await c.page.getByRole("dialog").waitFor();
};

const habitMenu = (item: Parameters<Translator["t"]>[0]) => async (c: Context) => {
	await button(c, c.t.t("common.more")).click();
	await c.page.getByRole("menuitem", { name: c.t.t(item) }).click();
};

/** Every step waits for its title: a click during the transition would hit the old step. */
const onboardingStep = (last: number) => async (c: Context) => {
	const { page, t } = c;
	const titles = [
		t.t("onboarding.compoundTitle"),
		t.t("onboarding.systemsTitle"),
		t.t("onboarding.nameTitle"),
		t.t("onboarding.identityTitle"),
		t.t("onboarding.habitsTitle"),
		t.t("onboarding.readyTitle"),
	];
	for (let step = 1; step <= last; step++) {
		await button(c, t.t(step === 1 ? "onboarding.begin" : "common.continue")).click();
		await page.getByRole("heading", { name: titles[step - 1] }).waitFor();
		if (step === 3) await page.getByRole("textbox").fill("Alex");
		if (step === 4) {
			await page.locator("[aria-pressed]").nth(0).click();
			await page.locator("[aria-pressed]").nth(2).click();
		}
	}
};

const editorStep = (steps: number) => async (c: Context) => {
	const title = c.page.locator("main h2, main h1").first();
	for (let step = 0; step < steps; step++) {
		const before = await title.textContent();
		await button(c, c.t.t("common.next")).click();
		await expect(title).not.toHaveText(before ?? "");
	}
};

const openAuth = (mode: "settings.signIn" | "settings.signUp") => async (c: Context) => {
	await button(c, c.t.t(mode)).click();
	await c.page.getByRole("dialog").waitFor();
};

const ONBOARDING: Screen[] = [
	["welcome", "First launch"],
	["compound", "1% better every day"],
	["systems", "Systems, not goals"],
	["name", "The person's name"],
	["identities", "Identities, two of them picked"],
	["habits", "Starter habits of the identity"],
	["ready", "Summary before starting"],
].map(([name, state], step) => ({
	id: `onboarding-${step + 1}-${name}`,
	route: "/onboarding",
	state: state as string,
	data: "new",
	open: step ? onboardingStep(step) : undefined,
	variants: step === 0 || step === 4 ? true : undefined,
}));

const EMPTY: Screen[] = [
	{ id: "today-empty", route: "/", state: "No habits", data: "empty", variants: true },
	{ id: "habits-empty", route: "/habits", state: "No habits", data: "empty" },
	{ id: "tasks-empty", route: "/tasks", state: "No tasks", data: "empty" },
	{ id: "journal-empty", route: "/journal", state: "No entries", data: "empty" },
	{ id: "identity-empty", route: "/identity", state: "No identities", data: "empty" },
	{ id: "insights-empty", route: "/insights", state: "Nothing to chart", data: "empty" },
	{ id: "scorecard-empty", route: "/scorecard", state: "No behaviors", data: "empty" },
	{ id: "you-empty", route: "/you", state: "No name, no data", data: "empty", only: "mobile" },
];

const TODAY: Screen[] = [
	{ id: "today", route: "/", state: "A day in progress", data: "sample", variants: true },
	{
		id: "today-past-day",
		route: "/?day=2026-10-13",
		state: "Yesterday, opened from the week strip",
		data: "sample",
	},
	{
		id: "today-level-up",
		route: "/",
		state: "First days of a month: suggestion to raise a goal",
		data: "sample",
		now: "2026-11-03T10:00:00-03:00",
	},
	{
		id: "today-month-behind",
		route: "/",
		state: "Last days of a month: goal at risk",
		data: "sample",
		now: "2026-10-28T10:00:00-03:00",
	},
	{
		id: "today-habit-menu",
		route: "/",
		state: "Actions of a habit",
		data: "sample",
		open: async (c) => {
			await openHabitMenu(c, "water");
		},
	},
	{
		id: "today-toast",
		route: "/",
		state: "A habit just done, with the undo toast",
		data: "sample",
		toast: true,
		open: async (c) => {
			await openHabitMenu(c, "expenses");
			// Stopped just before NOW: a longer jump at the shot would dismiss the toast.
			await c.page.clock.pauseAt(NOW.getTime() - 1000);
			await c.page.getByRole("menuitem", { name: c.t.t("tracker.expense.noSpend") }).click();
			await c.page.clock.runFor(500);
		},
	},
];

const LOGS: Screen[] = [
	["expenses", "log-expense", "Expense composer"],
	["read", "log-reading", "Reading composer"],
	["workout", "log-workout", "Workout composer"],
	["pushUps", "log-amount", "Amount composer"],
	["vegetables", "log-photo", "Photo or note composer"],
	["plan", "log-plan", "Plan for tomorrow"],
	["call", "log-connection", "Connection composer"],
	["sleep", "log-sleep", "Sleep composer"],
	["doomscroll", "log-slip", "Slip composer of a habit to break"],
].map(([key, id, state]) => ({
	id: id as string,
	route: "/",
	state: state as string,
	data: "sample",
	variants: key === "expenses" || undefined,
	open: logFromToday(key as string),
}));

const HABITS: Screen[] = [
	{ id: "habits", route: "/habits", state: "All habits", data: "sample", variants: true },
	{
		id: "habits-break",
		route: "/habits?filter=break",
		state: "Filter: habits to break",
		data: "sample",
	},
	{
		id: "habits-archived-empty",
		route: "/habits?filter=archived",
		state: "Filter with no result",
		data: "sample",
	},
	...[
		["read", "Reading tracker with a shelf"],
		["meditate", "Timer tracker"],
		["journal", "Writing tracker"],
		["expenses", "Expense tracker with a budget"],
		["workout", "Workout tracker, weekly habit"],
		["pushUps", "Amount tracker, missed twice"],
		["vegetables", "Photo tracker"],
		["plan", "Planning tracker"],
		["call", "Connection tracker"],
		["sleep", "Sleep tracker"],
		["water", "Counted habit without a tracker"],
		["doomscroll", "Habit to break"],
	].map(
		([key, state]): Screen => ({
			id: `habit-${key?.toLowerCase()}`,
			route: `/habits/demo-habit-${key}`,
			state: state as string,
			data: "sample",
			variants: key === "read" || undefined,
		}),
	),
	{
		id: "habit-menu",
		route: "/habits/demo-habit-read",
		state: "Actions of the habit page",
		data: "sample",
		open: async (c) => {
			await button(c, c.t.t("common.more")).click();
			await c.page.getByRole("menu").waitFor();
		},
	},
	{
		id: "habit-book",
		route: "/habits/demo-habit-read",
		state: "Adding a book to the shelf",
		data: "sample",
		open: async (c) => {
			await button(c, c.t.t("tracker.reading.addBook")).click();
			await c.page.getByRole("dialog").waitFor();
		},
	},
	{
		id: "habit-blueprint-slot",
		route: "/habits/demo-habit-water",
		state: "Editing one slot of the blueprint",
		data: "sample",
		open: async (c) => {
			await button(c, c.t.t("blueprint.board.fillNext")).click();
		},
	},
	{
		id: "habit-tracker-settings",
		route: "/habits/demo-habit-expenses",
		state: "Tracker settings",
		data: "sample",
		open: habitMenu("tracker.settings"),
	},
	{
		id: "habit-attach-tracker",
		route: "/habits/demo-habit-water",
		state: "Choosing how to log a plain habit",
		data: "sample",
		open: habitMenu("tracker.attach"),
	},
	{
		id: "habit-log-amount",
		route: "/habits/demo-habit-water",
		state: "Setting the count of the day",
		data: "sample",
		open: async (c) => {
			await button(c, c.t.t("habit.logAmount")).click();
			await c.page.getByRole("dialog").waitFor();
		},
	},
	{
		id: "habit-delete",
		route: "/habits/demo-habit-read",
		state: "Confirming the deletion",
		data: "sample",
		open: habitMenu("common.delete"),
	},
	{
		id: "habit-note",
		route: "/",
		state: "Note of a habit's day",
		data: "sample",
		open: async (c) => {
			await openHabitMenu(c, "water");
			await c.page.getByRole("menuitem", { name: c.t.t("habit.addNote") }).click();
		},
	},
	{
		id: "timer",
		route: "/habits/demo-habit-meditate/timer",
		state: "Before starting",
		data: "sample",
	},
	{
		id: "timer-running",
		route: "/habits/demo-habit-meditate/timer",
		state: "30 seconds in",
		data: "sample",
		open: async (c) => {
			await c.page.clock.pauseAt(NOW.getTime() - 30_000);
			await button(c, c.t.t("tracker.session.start")).click();
			await button(c, c.t.t("tracker.session.pause")).waitFor();
		},
	},
	{
		id: "write",
		route: "/habits/demo-habit-journal/write",
		state: "Writing screen with some text",
		data: "sample",
		open: async (c) => {
			await c.page.getByRole("textbox").last().fill(c.t.t("journal.example.note.text"));
		},
	},
];

const EDITOR: Screen[] = [
	...["identity", "what", "obvious", "easy", "satisfying", "review"].map(
		(name, step): Screen => ({
			id: `habit-new-${step + 1}-${name}`,
			route: "/habits/new?template=read",
			state: `Guided editor, step ${step + 1} of 6`,
			data: "sample",
			variants: name === "obvious" || undefined,
			open: editorStep(step),
		}),
	),
	{
		id: "habit-new-error",
		route: "/habits/new",
		state: "Step 2 without a name",
		data: "empty",
		open: async (c) => {
			await editorStep(1)(c);
			await button(c, c.t.t("common.next")).click();
			await c.page.getByText(c.t.t("form.nameRequired")).waitFor();
		},
	},
	{
		id: "habit-new-break",
		route: "/habits/new?kind=break",
		state: "Quick editor for a habit to break",
		data: "sample",
		open: (c) => c.page.getByRole("radio", { name: c.t.t("form.quick") }).click(),
	},
	{
		id: "habit-edit",
		route: "/habits/demo-habit-read/edit",
		state: "Editing an existing habit",
		data: "sample",
	},
	{
		id: "habit-edit-icon",
		route: "/habits/demo-habit-read/edit",
		state: "Icon picker",
		data: "sample",
		open: async (c) => {
			await button(c, new RegExp(`^${c.t.t("form.emoji")}: `)).click();
		},
	},
];

const TASKS: Screen[] = [
	{ id: "tasks", route: "/tasks", state: "All groups", data: "sample", variants: true },
	{
		id: "tasks-repeat-menu",
		route: "/tasks",
		state: "Repeat options of the quick add",
		data: "sample",
		open: async (c) => {
			await button(c, new RegExp(`^${c.t.t("repeat.label")}: `)).click();
			await c.page.getByRole("menu").waitFor();
		},
	},
	{
		id: "tasks-repeat-custom",
		route: "/tasks",
		state: "Custom repetition",
		data: "sample",
		open: async (c) => {
			await button(c, new RegExp(`^${c.t.t("repeat.label")}: `)).click();
			await c.page
				.getByRole("menuitemradio", { name: c.t.t("repeat.custom") })
				.or(c.page.getByRole("menuitem", { name: c.t.t("repeat.custom") }))
				.click();
		},
	},
	{
		id: "tasks-date-picker",
		route: "/tasks",
		state: "Picking a date",
		data: "sample",
		open: async (c) => {
			await button(c, c.t.t("tasks.date.pick")).click();
		},
	},
	{
		id: "task-new",
		route: "/tasks",
		state: "New task",
		data: "sample",
		open: async (c) => {
			await c.page.keyboard.press("n");
			await c.page.getByRole("dialog").waitFor();
		},
	},
	{
		id: "task-edit",
		route: "/tasks",
		state: "Editing a task",
		data: "sample",
		open: async (c) => {
			await c.page.getByRole("checkbox").first().locator("xpath=following::button[1]").click();
			await c.page.getByRole("dialog").waitFor();
		},
	},
	{
		id: "task-series",
		route: "/tasks",
		state: "Editing a repeating task, with its history",
		data: "sample",
		variants: true,
		open: async (c) => {
			// "Every 3 days" is in the accessible name of the row, after the title.
			await button(c, /(Every 3 days|A cada 3 dias)/).click();
			await c.page.getByRole("dialog").waitFor();
		},
	},
];

const JOURNAL_KINDS = [
	["evidence", "&identity=demo-identity-reader"],
	["awareness", ""],
	["recovery", "&habit=demo-habit-pushUps"],
	["checkin", "&habit=demo-habit-read"],
	["contract", "&habit=demo-habit-workout"],
	["belief", ""],
	["review", "&scope=week"],
	["integrity", ""],
	["note", ""],
];

const JOURNAL: Screen[] = [
	{ id: "journal", route: "/journal", state: "Timeline", data: "sample", variants: true },
	{
		id: "journal-no-results",
		route: "/journal?q=zzz",
		state: "Search with no result",
		data: "sample",
	},
	{
		id: "journal-new",
		route: "/journal/new",
		state: "Choosing what to write",
		data: "sample",
		variants: true,
	},
	{
		id: "journal-new-pick-habit",
		route: "/journal/new?kind=contract",
		state: "Choosing the habit of a contract",
		data: "sample",
	},
	...JOURNAL_KINDS.map(
		([kind, query]): Screen => ({
			id: `journal-new-${kind}`,
			route: `/journal/new?kind=${kind}${query}`,
			state: `Blank entry: ${kind}`,
			data: "sample",
		}),
	),
	{
		id: "journal-entry-contract",
		route: "/journal/demo-journal-5",
		state: "Signed contract",
		data: "sample",
	},
	{
		id: "journal-entry-review",
		route: "/journal/demo-journal-7",
		state: "Review with the numbers of its period",
		data: "sample",
	},
];

const OTHERS: Screen[] = [
	{ id: "identity", route: "/identity", state: "With votes", data: "sample", variants: true },
	{
		id: "identity-edit",
		route: "/identity",
		state: "Editing an identity",
		data: "sample",
		open: async (c) => {
			await c.page.locator('main [aria-haspopup="menu"]').first().click();
			await c.page.getByRole("menuitem", { name: c.t.t("common.edit") }).click();
		},
	},
	{
		id: "identity-delete",
		route: "/identity",
		state: "Confirming the deletion",
		data: "sample",
		open: async (c) => {
			await c.page.locator('main [aria-haspopup="menu"]').first().click();
			await c.page.getByRole("menuitem", { name: c.t.t("common.delete") }).click();
		},
	},
	{ id: "insights", route: "/insights", state: "Last 30 days", data: "sample", variants: true },
	{ id: "insights-year", route: "/insights?range=365", state: "Last year", data: "sample" },
	{ id: "scorecard", route: "/scorecard", state: "With behaviors", data: "sample", variants: true },
	{
		id: "you",
		route: "/you",
		state: "Menu of the You tab",
		data: "sample",
		only: "mobile",
		variants: true,
	},
	{ id: "settings", route: "/settings", state: "Signed out", data: "sample", variants: true },
	{
		id: "settings-reset",
		route: "/settings",
		state: "Confirming the reset",
		data: "sample",
		open: (c) => button(c, c.t.t("settings.reset")).click(),
	},
	{ id: "not-found", route: "/nowhere", state: "Unknown address", data: "sample" },
	{
		id: "palette",
		route: "/",
		state: "Command palette",
		data: "sample",
		only: "desktop",
		variants: true,
		open: (c) => c.page.keyboard.press("Control+k"),
	},
	{
		id: "shortcuts",
		route: "/",
		state: "Keyboard shortcuts",
		data: "sample",
		only: "desktop",
		open: (c) => c.page.keyboard.press("?"),
	},
	{
		id: "four-laws",
		route: "/settings",
		state: "The four laws of behavior change",
		data: "sample",
		open: (c) => c.page.getByRole("button", { name: /four laws|quatro leis/i }).click(),
	},
	{
		id: "create-sheet",
		route: "/",
		state: "The + of the tab bar",
		data: "sample",
		only: "mobile",
		variants: true,
		open: (c) => button(c, c.web.create).click(),
	},
];

const ACCOUNT: Screen[] = [
	{
		id: "account-signed-out",
		route: "/account",
		state: "Signed out",
		data: "sample",
		variants: true,
	},
	{
		id: "auth-sign-in",
		route: "/account",
		state: "Sign in",
		data: "sample",
		open: openAuth("settings.signIn"),
	},
	{
		id: "auth-sign-up",
		route: "/account",
		state: "Create account",
		data: "sample",
		variants: true,
		open: openAuth("settings.signUp"),
	},
	{
		id: "auth-self-hosted",
		route: "/account",
		state: "Sign in to another server",
		data: "sample",
		open: async (c) => {
			await button(c, c.t.t("account.serverChange")).click();
			await c.page.getByRole("dialog").waitFor();
		},
	},
	{
		id: "auth-error",
		route: "/account",
		state: "Wrong password",
		data: "sample",
		open: async (c) => {
			await openAuth("settings.signIn")(c);
			const dialog = c.page.getByRole("dialog");
			await dialog.getByLabel(c.t.t("settings.email")).fill("nobody@example.com");
			await dialog.getByLabel(c.t.t("settings.password"), { exact: true }).fill("not the password");
			await dialog.getByRole("button", { name: c.t.t("settings.signIn"), exact: true }).click();
			await dialog.getByRole("alert").waitFor();
		},
	},
	{ id: "account", route: "/account", state: "Signed in", data: "account", variants: true },
	{ id: "settings-signed-in", route: "/settings", state: "Signed in", data: "account" },
	{
		id: "account-change-password",
		route: "/account",
		state: "Changing the password",
		data: "account",
		open: (c) => button(c, c.t.t("account.changePassword")).click(),
	},
	{
		id: "ai-consent",
		route: "/account",
		state: "Turning on AI suggestions",
		data: "account",
		open: async (c) => {
			await c.page.getByRole("switch", { name: new RegExp(c.t.t("ai.suggestToggle")) }).click();
			await c.page.getByRole("dialog").waitFor();
		},
	},
	{
		id: "auth-merge",
		route: "/account",
		state: "Signing in on a device that already has data",
		data: "second-device",
	},
	{
		id: "account-delete",
		route: "/account",
		state: "Confirming the deletion of the account",
		data: "account",
		open: (c) => button(c, c.t.t("account.delete")).click(),
	},
];

export const SCREENS: Screen[] = [
	...ONBOARDING,
	...EMPTY,
	...TODAY,
	...LOGS,
	...HABITS,
	...EDITOR,
	...TASKS,
	...JOURNAL,
	...OTHERS,
	...ACCOUNT,
];

import { mkdir } from "node:fs/promises";
import path from "node:path";
import { createTranslator } from "@atomic/core";
import { type Page, expect, test } from "@playwright/test";
import sharp from "sharp";
import { NOW } from "../app";
import { type Context, SCREENS, type Screen } from "./screens";
import { type CaptureSet, SETS } from "./sets";

/** An open layer keeps the size of the window; a page grows to show all of itself. */
const LAYER = '[role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"]';

/** How much taller the window must be for nothing to scroll. */
const hiddenHeight = (page: Page) =>
	page.evaluate((selector) => {
		const layers = [...document.querySelectorAll(selector)];
		if (!layers.length) return document.documentElement.scrollHeight - window.innerHeight;
		const scrollable = layers
			.flatMap((layer) => [layer, ...layer.querySelectorAll("*")])
			.filter((el) => /auto|scroll/.test(getComputedStyle(el).overflowY));
		return Math.max(0, ...scrollable.map((el) => el.scrollHeight - el.clientHeight));
	}, LAYER);

/** Waits for two equal frames, which `page.screenshot` alone does not do. */
async function stillFrame(page: Page) {
	let last = await page.screenshot({ animations: "disabled" });
	await expect
		.poll(
			async () => {
				const next = await page.screenshot({ animations: "disabled" });
				const same = next.equals(last);
				last = next;
				return same;
			},
			{ intervals: [100], timeout: 10_000, message: "the screen never stops moving" },
		)
		.toBe(true);
	return last;
}

async function shoot(page: Page, screen: Screen, file: string) {
	const size = page.viewportSize();
	if (!size) throw new Error("The capture needs a fixed viewport");
	await page.addStyleTag({
		content: `* { scrollbar-width: none !important; }
			${screen.toast ? "" : "[data-sonner-toaster] { display: none !important; }"}`,
	});
	await page.evaluate(() => document.fonts.ready);
	await page.mouse.move(0, 0);
	await stillFrame(page);
	await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());

	// Growing the window can change the content (`dvh`), so measure until nothing is hidden.
	const { height } = size;
	let hidden = await hiddenHeight(page);
	while (hidden > 1) {
		const before = hidden;
		size.height += hidden;
		await page.setViewportSize(size);
		await stillFrame(page);
		hidden = await hiddenHeight(page);
		if (hidden >= before) {
			// A list with a fixed height (the palette) scrolls in any window.
			await page.setViewportSize({ ...size, height });
			await stillFrame(page);
			break;
		}
	}
	// A menu or popover hangs on its button: scrolling would take it out of the picture.
	const popover = page.locator("[data-radix-popper-content-wrapper]");
	if (await popover.count()) await expect(popover).toBeInViewport({ ratio: 1 });
	else await page.evaluate(() => window.scrollTo(0, 0));
	// Every capture shows the same instant, however long the clicks took.
	await page.clock.pauseAt(new Date(screen.now ?? NOW));
	// Still loading? The merge question is the exception: the form under it waits for the answer.
	if (screen.data !== "second-device") {
		await expect(page.locator(".animate-spin")).toHaveCount(0);
	}
	if (screen.toast) await expect(page.locator("[data-sonner-toast]")).toBeInViewport();
	await mkdir(path.dirname(file), { recursive: true });
	// 256 colors without dithering: under half the size, and still readable at 1:1.
	await sharp(await stillFrame(page))
		.png({ palette: true, dither: 0, compressionLevel: 9 })
		.toFile(file);
}

async function prepare(
	page: Page,
	set: CaptureSet,
	screen: Pick<Screen, "data" | "now">,
): Promise<Context> {
	const t = createTranslator(set.locale);
	const context = { page, t, web: { create: set.locale === "en" ? "Create" : "Criar" } };
	const click = (name: string) => page.getByRole("button", { name, exact: true }).click();
	// The account page shows the browser's name, and this API says "HeadlessChrome".
	await page.addInitScript(() =>
		Object.defineProperty(Navigator.prototype, "userAgentData", { value: undefined }),
	);
	// One minute early: `shoot` stops the clock on the exact time.
	await page.clock.install({ time: new Date(screen.now ?? NOW).getTime() - 60_000 });
	await page.goto("/");
	if (screen.data === "empty") await click(t.t("common.skip"));
	if (screen.data === "sample") await click(t.t("onboarding.explore"));
	if (screen.data !== "new") await page.getByRole("main").waitFor();
	return context;
}

const tagOf = (screen: Screen) => [
	...(screen.variants ? ["@variants"] : []),
	...(screen.only ? [`@${screen.only}-only`] : []),
];
const fileOf = (set: string, id: string) =>
	path.join(import.meta.dirname, "../screens", set, `${id}.png`);

const inAccount = (screen: Screen) => ["account", "second-device"].includes(screen.data);

for (const screen of SCREENS.filter((screen) => !inAccount(screen))) {
	test(screen.id, { tag: tagOf(screen) }, async ({ page }, testInfo) => {
		const context = await prepare(page, SETS[testInfo.project.name] as CaptureSet, screen);
		if (screen.route !== "/onboarding") await page.goto(`/#${screen.route}`);
		await screen.open?.(context);
		await shoot(page, screen, fileOf(testInfo.project.name, screen.id));
	});
}

// One test, because all these screens share one account.
test("signed-in", { tag: "@variants" }, async ({ page, browser }, testInfo) => {
	test.setTimeout(180_000);
	const set = SETS[testInfo.project.name] as CaptureSet;
	const screens = SCREENS.filter((s) => inAccount(s) && (set.base || s.variants));
	const email = `${set.person.toLowerCase()}@example.com`;
	const password = "correct horse battery";

	const authenticate = async (
		{ page, t }: Context,
		mode: "settings.signIn" | "settings.signUp",
	) => {
		const submit = { name: t.t(mode), exact: true };
		await page.goto("/#/account");
		await page.getByRole("button", submit).click();
		const dialog = page.getByRole("dialog");
		if (mode === "settings.signUp") {
			await dialog.getByLabel(t.t("settings.displayName")).fill(set.person);
		}
		await dialog.getByLabel(t.t("settings.email")).fill(email);
		await dialog.getByLabel(t.t("settings.password"), { exact: true }).fill(password);
		await dialog.getByRole("button", submit).click();
	};

	const context = await prepare(page, set, { data: "sample" });
	await authenticate(context, "settings.signUp");
	await page
		.getByText(context.t.t("sync.backedUp", { time: "" }))
		.first()
		.waitFor();
	for (const screen of screens.filter((s) => s.data === "account")) {
		await page.goto(`/#${screen.route}`);
		await page.reload();
		await screen.open?.(context);
		await shoot(page, screen, fileOf(testInfo.project.name, screen.id));
		await page.setViewportSize(set.viewport);
		// Back to one minute before, so the next capture can stop at the same time too.
		await page.clock.setSystemTime(NOW.getTime() - 60_000);
		await page.clock.resume();
	}

	for (const screen of screens.filter((s) => s.data === "second-device")) {
		const other = await browser.newPage();
		await authenticate(await prepare(other, set, { data: "sample" }), "settings.signIn");
		await other.getByRole("alertdialog").waitFor();
		await shoot(other, screen, fileOf(testInfo.project.name, screen.id));
		await other.close();
	}
});

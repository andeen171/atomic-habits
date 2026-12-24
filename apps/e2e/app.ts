import { type Page, expect } from "@playwright/test";

/**
 * "Now" in the tests and in the captures: a Wednesday in the middle of a month,
 * so the sample data has a week, a month and a gym-bag day in progress.
 */
export const NOW = new Date("2026-10-14T10:00:00-03:00");
export const TIMEZONE = "America/Sao_Paulo";

/** Opens the app on a device with no data, at `NOW`; the clock then runs normally. */
export async function openApp(page: Page) {
	await page.clock.install({ time: NOW });
	await page.goto("/");
}

/**
 * Does `change` and reloads before any timer of the app can fire, so nothing that waits
 * to be saved gets its turn.
 */
export async function reloadRightAfter(page: Page, change: () => Promise<void>) {
	await page.clock.pauseAt(new Date(NOW.getTime() + 60_000));
	await change();
	await page.reload();
	await page.clock.resume();
}

/** The app with nothing created: the onboarding skipped. */
export async function openEmpty(page: Page) {
	await openApp(page);
	await page.getByRole("button", { name: "Skip" }).click();
	await expect(page.getByRole("heading", { name: "Start with one tiny habit" })).toBeVisible();
}

/** The app with the sample data of the onboarding. */
export async function openSample(page: Page) {
	await openApp(page);
	await page.getByRole("button", { name: "Explore with sample data" }).click();
	await expect(page.getByRole("heading", { name: "Today", level: 1 })).toBeVisible();
}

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

/**
 * Reloads the page once `text` is on disk. The store waits 200 ms before it writes
 * to IndexedDB, and a reload inside that window loses the change.
 */
export async function reloadSaved(page: Page, text: string) {
	const stored = () =>
		page.evaluate(
			() =>
				new Promise<string>((resolve, reject) => {
					const opening = indexedDB.open("atomic-habits");
					opening.onerror = () => reject(opening.error);
					opening.onsuccess = () => {
						const kv = opening.result.transaction("kv").objectStore("kv").getAll();
						kv.onsuccess = () => {
							opening.result.close();
							resolve(kv.result.join("\n"));
						};
					};
				}),
		);
	await expect.poll(stored).toContain(text);
	await page.reload();
}

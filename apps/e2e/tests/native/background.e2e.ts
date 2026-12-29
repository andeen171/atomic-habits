import { expect, test } from "@playwright/test";
import { NOW, openApp } from "../../app";

test("saves the journal text typed right before leaving the app", async ({ page }) => {
	await openApp(page);
	await page.getByRole("button", { name: "Skip" }).click();
	await expect(page.getByRole("button", { name: "Create your first habit" })).toBeVisible();
	await page.getByRole("button", { name: "Create a habit or task" }).click();
	await page.getByRole("button", { name: "Journal entry" }).click();
	await page.getByRole("button", { name: "Free note" }).click();
	const text = page.getByRole("textbox", { name: "What's on your mind?" });
	await expect(text).toBeVisible();

	const saved = () => page.evaluate(() => JSON.stringify({ ...localStorage }));
	// The first text creates the entry at once; only the next ones wait for a pause.
	await text.fill("Walked");
	await expect.poll(saved).toContain("Walked");

	// Android stops the timers of an app in the background, and may end it there.
	await page.clock.pauseAt(new Date(NOW.getTime() + 60_000));
	await text.fill("Walked to work today");
	await page.evaluate(() => {
		Object.defineProperty(document, "visibilityState", { value: "hidden" });
		document.dispatchEvent(new Event("visibilitychange"));
	});

	// Not a reload: it tells the app a second time that it is leaving, which also saves.
	await expect.poll(saved).toContain("Walked to work today");
});

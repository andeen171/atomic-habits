import { expect, test } from "@playwright/test";
import { openEmpty, reloadSaved } from "../../app";

test("writes a journal entry that saves itself", async ({ page }) => {
	const text = "Slept early and woke up rested.";
	await openEmpty(page);
	await page.getByRole("link", { name: "Journal" }).click();
	await page.getByRole("link", { name: "New entry" }).first().click();
	await page.getByRole("button", { name: /^Free note/ }).click();
	await page.getByRole("textbox", { name: "What's on your mind?" }).fill(text);
	await expect(page.getByText("Saved", { exact: true }).first()).toBeVisible();
	await page.getByRole("main").getByRole("button", { name: "Done" }).click();
	await expect(page.getByRole("heading", { name: "Journal", level: 1 })).toBeVisible();
	await expect(page.getByText(text)).toBeVisible();

	await reloadSaved(page, text);
	await page.getByRole("link", { name: `Free note, Today: ${text}` }).click();
	await expect(page.getByRole("textbox", { name: "What's on your mind?" })).toHaveValue(text);
});

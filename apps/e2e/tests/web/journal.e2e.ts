import { expect, test } from "@playwright/test";
import { openEmpty, openSample, reloadRightAfter } from "../../app";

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

	await page.reload();
	await page.getByRole("link", { name: `Free note, Today: ${text}` }).click();
	await expect(page.getByRole("textbox", { name: "What's on your mind?" })).toHaveValue(text);
});

test("keeps the text typed right before a reload", async ({ page }) => {
	await openEmpty(page);
	await page.getByRole("link", { name: "Journal" }).click();
	await page.getByRole("link", { name: "New entry" }).first().click();
	await page.getByRole("button", { name: /^Free note/ }).click();
	const note = page.getByRole("textbox", { name: "What's on your mind?" });
	await note.fill("Slept");
	await expect(page.getByText("Saved", { exact: true }).first()).toBeVisible();

	await reloadRightAfter(page, () => note.fill("Slept early"));
	// The address of a new entry opens a blank editor: what was written is in the list.
	await page.getByRole("main").getByRole("button", { name: "Done" }).click();
	await page.getByRole("link", { name: "Free note, Today: Slept early" }).click();
	await expect(note).toHaveValue("Slept early");
});

test("counts every linked entry on an identity card, not only evidence", async ({ page }) => {
	await openSample(page);
	await page.getByRole("link", { name: "Identity", exact: true }).click();
	const card = page
		.getByRole("article")
		.filter({ has: page.getByRole("heading", { name: "I am an active person" }) });
	await expect(card.getByText("I will work out, 3 times a week.")).toBeVisible();
	await expect(card.getByText("1 entry", { exact: true })).toBeVisible();

	await card.getByRole("button", { name: /^Evidence for/ }).click();
	await card.getByRole("textbox").fill("Took the stairs.");
	await card.getByRole("textbox").press("Enter");
	await expect(card.getByText("2 entries", { exact: true })).toBeVisible();
});

import { expect, test } from "@playwright/test";
import { openSample } from "../../app";

test("attaches a tracker only after one is picked", async ({ page }) => {
	await openSample(page);
	await page.goto("/#/habits/demo-habit-water");
	await page.getByRole("button", { name: "More" }).click();
	await page.getByRole("menuitem", { name: "Log it in the app…" }).click();
	const dialog = page.getByRole("dialog", { name: "Log it in the app" });
	const save = dialog.getByRole("button", { name: "Save", exact: true });
	await expect(dialog.getByRole("radio", { name: /^Number log/ })).toBeVisible();
	await expect(dialog.getByRole("radio", { checked: true })).toHaveCount(0);
	await expect(save).toBeDisabled();

	// The radio is a 1px box under its card: people click the card.
	await dialog.getByText("Number log", { exact: true }).click();
	await expect(dialog.getByRole("radio", { name: /^Number log/ })).toBeChecked();
	await save.click();
	await expect(dialog).toBeHidden();
	await expect(page.getByRole("heading", { name: "Number log" })).toBeVisible();

	// An existing tracker opens on its own settings, ready to save.
	await page.getByRole("button", { name: "More" }).click();
	await page.getByRole("menuitem", { name: "Tracker settings" }).click();
	const settings = page.getByRole("dialog", { name: "Tracker settings" });
	await expect(settings.getByRole("button", { name: "Save", exact: true })).toBeEnabled();
	await expect(settings.getByRole("radiogroup", { name: "How will you log it?" })).toHaveCount(0);
});

test("logs an expense, which completes the habit", async ({ page }) => {
	await openSample(page);
	await page.getByRole("button", { name: /^Log expenses,/ }).click();
	const dialog = page.getByRole("dialog", { name: "Log expenses" });
	await dialog.getByRole("textbox", { name: "Amount (US dollar)" }).fill("12.50");
	await dialog.getByRole("radio", { name: "Transport" }).click();
	await dialog.getByRole("button", { name: "Save", exact: true }).click();
	await expect(dialog).toBeHidden();
	await expect(page.getByText("2 of 10 done")).toBeVisible();

	await page.getByRole("link", { name: "Log expenses" }).click();
	const entries = page.getByRole("region", { name: "Entries" });
	await expect(entries.getByRole("button", { name: /\$12\.50 .*Transport$/ })).toBeVisible();

	await entries.getByRole("button", { name: "Actions for $12.50" }).click();
	await page.getByRole("menuitem", { name: "Delete" }).click();
	await expect(entries.getByRole("button", { name: /\$12\.50/ })).toHaveCount(0);
	await page.getByRole("link", { name: /^Today/ }).click();
	await expect(page.getByText("1 of 10 done")).toBeVisible();
});

test("says that logging a habit to break is a slip", async ({ page }) => {
	await openSample(page);
	await page.goto("/#/habits/demo-habit-doomscroll");
	await expect(page.getByText("Logging here counts as a slip.")).toBeVisible();
	await expect(page.getByText("This habit is done when you log it here.")).toHaveCount(0);

	await page.goto("/#/habits/new?kind=break");
	await page.getByRole("radio", { name: "Quick" }).click();
	await expect(page.getByRole("radio", { name: /^Simple check-off/ })).toBeVisible();
	await expect(page.getByText("Tap only if you slip.")).toBeVisible();
	await expect(page.getByText("Tap to mark it done.")).toHaveCount(0);
});

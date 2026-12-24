import { expect, test } from "@playwright/test";
import { openSample } from "../../app";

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

import { type Page, expect, test } from "@playwright/test";
import { openEmpty, reloadRightAfter } from "../../app";

/** Creates "Stretch" with the guided editor and goes back to Today. */
async function createStretch(page: Page) {
	await openEmpty(page);
	await page.getByRole("link", { name: "Create your first habit" }).click();

	await expect(page.getByRole("heading", { name: "Who do you want to become?" })).toBeVisible();
	await page.getByRole("button", { name: "Next" }).click();
	await expect(page.getByRole("heading", { name: "What will you do?" })).toBeVisible();
	await page.getByRole("button", { name: "Next" }).click();
	await expect(page.getByText("Give your habit a name.")).toBeVisible();
	await page.getByRole("textbox", { name: "Habit" }).fill("Stretch");
	await page.getByRole("button", { name: "Next" }).click();
	await expect(page.getByRole("heading", { name: "Make it obvious" })).toBeVisible();
	await page.getByRole("button", { name: "Next" }).click();
	await expect(page.getByRole("heading", { name: "Make it easy" })).toBeVisible();
	await page.getByRole("button", { name: "Next" }).click();
	await expect(
		page.getByRole("heading", { name: "Make it attractive & satisfying" }),
	).toBeVisible();
	await page.getByRole("button", { name: "Next" }).click();
	await expect(page.getByRole("heading", { name: "Your habit blueprint" })).toBeVisible();
	await page.getByRole("button", { name: "Create habit" }).click();
	await expect(page.getByRole("heading", { name: "Stretch", level: 1 })).toBeVisible();

	await page.getByRole("link", { name: /^Today/ }).click();
	await expect(page.getByText("0 of 1 done")).toBeVisible();
	return page.getByRole("checkbox", { name: /^Stretch/ });
}

test("creates a habit with the guided editor and marks it done", async ({ page }) => {
	const stretch = await createStretch(page);
	await stretch.click();
	await expect(stretch).toBeChecked();
	await expect(page.getByText("Perfect day")).toBeVisible();

	await page.reload();
	await expect(stretch).toBeChecked();
	await stretch.click();
	await expect(page.getByText("0 of 1 done")).toBeVisible();
});

test("keeps a habit marked right before a reload", async ({ page }) => {
	const stretch = await createStretch(page);
	await reloadRightAfter(page, () => stretch.click());
	await expect(stretch).toBeChecked();
});

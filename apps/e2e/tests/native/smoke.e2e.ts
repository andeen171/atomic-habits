import { expect, test } from "@playwright/test";

test("opens the app and creates a habit", async ({ page }) => {
	await page.goto("/");
	await page.getByRole("button", { name: "Skip" }).click();
	await page.getByRole("button", { name: "Create your first habit" }).click();

	const next = page.getByRole("button", { name: "Next" });
	const step = (title: string) => expect(page.getByRole("heading", { name: title })).toBeVisible();
	await step("Who do you want to become?");
	await next.click();
	await step("What will you do?");
	await page.getByRole("textbox", { name: "Habit" }).fill("Stretch");
	await next.click();
	await step("Make it obvious");
	await next.click();
	await step("Make it easy");
	await next.click();
	await step("Make it attractive & satisfying");
	await next.click();
	await step("Your habit blueprint");
	await page.getByRole("button", { name: "Create habit" }).click();

	await expect(page.getByText("0 of 1 done")).toBeVisible();
	await page.getByRole("checkbox", { name: "Stretch, 0/1" }).click();
	await expect(page.getByRole("checkbox", { name: "Stretch, 1/1" })).toBeVisible();
	await expect(page.getByText("1 of 1 done")).toBeVisible();
});

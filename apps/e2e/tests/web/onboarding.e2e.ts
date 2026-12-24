import { expect, test } from "@playwright/test";
import { openApp, openSample, reloadSaved } from "../../app";

test("explores the sample data, which survives a reload", async ({ page }) => {
	await openSample(page);
	await expect(page.getByText("1 of 10 done")).toBeVisible();

	await reloadSaved(page, "demo-habit-meditate");
	await expect(page.getByText("1 of 10 done")).toBeVisible();
	await expect(page.getByRole("checkbox", { name: "Call the dentist" })).toBeVisible();
});

test("walks through every step and starts with the chosen habit", async ({ page }) => {
	await openApp(page);
	await page.getByRole("button", { name: "Begin" }).click();
	await expect(page.getByRole("heading", { name: "1% better every day" })).toBeVisible();
	await page.getByRole("button", { name: "Continue" }).click();
	await expect(page.getByRole("heading", { name: "Systems, not goals" })).toBeVisible();
	await page.getByRole("button", { name: "Continue" }).click();
	await page.getByRole("textbox", { name: "Your name" }).fill("Alex");
	await page.getByRole("button", { name: "Continue" }).click();

	await expect(page.getByRole("button", { name: "Continue" })).toBeDisabled();
	await page.getByRole("button", { name: "I am a reader" }).click();
	await page.getByRole("button", { name: "Continue" }).click();
	await expect(page.getByRole("button", { name: /^Read 10 pages/, pressed: true })).toBeVisible();
	await page.getByRole("button", { name: "Continue" }).click();
	await page.getByRole("button", { name: "Let's go" }).click();

	await expect(page.getByText("Good morning, Alex")).toBeVisible();
	await expect(page.getByText("Read 10 pages").first()).toBeVisible();
	await page.getByRole("link", { name: "Identity" }).click();
	await expect(page.getByRole("heading", { name: "I am a reader" })).toBeVisible();
});

import { type Page, expect, test } from "@playwright/test";

const PASSWORD = "correct horse battery";

/** The real clock, unlike the other tests: the server refuses edits dated in the future. */
async function openDevice(page: Page) {
	await page.goto("/");
	await page.getByRole("button", { name: "Skip" }).click();
}

const task = (page: Page, title: string) => page.getByRole("checkbox", { name: title });

async function openTasks(page: Page) {
	await page.getByRole("link", { name: /^Tasks/ }).click();
}

async function addTask(page: Page, title: string) {
	await openTasks(page);
	await page.getByPlaceholder("Add a task…").fill(title);
	await page.getByPlaceholder("Add a task…").press("Enter");
	await expect(task(page, title)).toBeVisible();
}

test("two devices of one account end up with the same data", async ({ page, browser }) => {
	const email = `e2e-${crypto.randomUUID()}@example.com`;

	await openDevice(page);
	await addTask(page, "From the first device");
	await page.goto("/#/account");
	await page.getByRole("button", { name: "Create account" }).click();
	const signUp = page.getByRole("dialog");
	await signUp.getByLabel("Name").fill("Alex");
	await signUp.getByLabel("Email").fill(email);
	await signUp.getByLabel("Password", { exact: true }).fill(PASSWORD);
	await signUp.getByRole("button", { name: "Create account" }).click();
	await expect(page.getByRole("link", { name: "Backed up just now" })).toBeVisible();

	const second = await browser.newPage();
	await openDevice(second);
	await addTask(second, "From the second device");
	await second.goto("/#/account");
	await second.getByRole("button", { name: "Sign in" }).click();
	const signIn = second.getByRole("dialog");
	await signIn.getByLabel("Email").fill(email);
	await signIn.getByLabel("Password", { exact: true }).fill(PASSWORD);
	await signIn.getByRole("button", { name: "Sign in" }).click();
	await second.getByRole("button", { name: /^Merge both/ }).click();
	await expect(second.getByRole("link", { name: "Backed up just now" })).toBeVisible();

	await openTasks(second);
	await expect(task(second, "From the first device")).toBeVisible();
	await expect(task(second, "From the second device")).toBeVisible();
	const pushed = second.waitForResponse((r) => r.url().includes("/trpc/sync.push") && r.ok());
	await task(second, "From the first device").click();
	await pushed;

	await page.goto("/#/account");
	await page.getByRole("button", { name: "Sync now" }).click();
	await openTasks(page);
	await expect(task(page, "From the second device")).not.toBeChecked();
	await expect(task(page, "From the first device")).toBeHidden();
	await second.close();
});

import { expect, test } from "@playwright/test";
import { openEmpty, openSample } from "../../app";

test("a backup exported from one device restores another", async ({ page, browser }) => {
	await openSample(page);
	await page.getByRole("link", { name: "Settings" }).click();
	const downloading = page.waitForEvent("download");
	await page.getByRole("button", { name: "Export backup" }).click();
	const download = await downloading;
	expect(download.suggestedFilename()).toBe("atomic-backup-2026-10-14.json");

	const other = await browser.newPage();
	await openEmpty(other);
	await other.getByRole("link", { name: "Settings" }).click();
	const choosing = other.waitForEvent("filechooser");
	await other.getByRole("button", { name: "Import backup" }).click();
	await (await choosing).setFiles(await download.path());
	await expect(other.getByText(/items imported/)).toBeVisible();

	await other.reload();
	await other.getByRole("link", { name: "Today" }).click();
	await expect(other.getByText("1 of 10 done")).toBeVisible();
	await other.close();
});

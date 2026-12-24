import { expect, test } from "@playwright/test";
import { openEmpty } from "../../app";

test("a daily task done today comes back tomorrow", async ({ page }) => {
	await openEmpty(page);
	await page.getByRole("link", { name: "Tasks", exact: true }).click();
	const quickAdd = page.getByPlaceholder("Add a task…");
	await quickAdd.fill("Water the ferns");
	const repeat = page.getByRole("button", { name: /^Repeat:/ });
	await repeat.click();
	await page.getByRole("menuitemradio", { name: "Every day" }).click();
	// The menu gives the focus back when it closes; an earlier Enter would open it again.
	await expect(repeat).toBeFocused();
	await quickAdd.press("Enter");

	const task = { name: "Water the ferns, Every day" };
	const today = page.getByRole("region", { name: "Today" });
	const tomorrow = page.getByRole("region", { name: "Tomorrow" });
	await expect(today.getByRole("checkbox", task)).not.toBeChecked();

	await today.getByRole("checkbox", task).click();
	await expect(tomorrow.getByRole("checkbox", task)).not.toBeChecked();
	await expect(today).toBeHidden();

	await page.clock.fastForward("24:00:00");
	await expect(today.getByRole("checkbox", task)).not.toBeChecked();
	await expect(tomorrow).toBeHidden();

	await page.reload();
	await expect(today.getByRole("checkbox", task)).not.toBeChecked();
});

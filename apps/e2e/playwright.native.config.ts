import { defineConfig, devices } from "@playwright/test";
import { TIMEZONE } from "./app";
import { PORTS, nativeApp } from "./servers";

/**
 * Smoke test of apps/native through its web build: the same screens, navigation and
 * store as on a phone, without what only a device has (MMKV, notifications, haptics).
 */
export default defineConfig({
	testDir: "./tests/native",
	testMatch: "**/*.e2e.ts",
	outputDir: "./dist/results-native",
	forbidOnly: !!process.env.CI,
	reporter: process.env.CI ? [["github"], ["list"]] : "list",
	use: {
		...devices["Pixel 7"],
		baseURL: `http://localhost:${PORTS.native.web}`,
		locale: "en-US",
		timezoneId: TIMEZONE,
		trace: "retain-on-failure",
	},
	webServer: nativeApp(PORTS.native.web),
});

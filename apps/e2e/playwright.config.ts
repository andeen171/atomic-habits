import { defineConfig, devices } from "@playwright/test";
import { TIMEZONE } from "./app";
import { PORTS, syncServer, webApp } from "./servers";

/** End-to-end tests of apps/web against its production build and a local sync server. */
export default defineConfig({
	testDir: "./tests/web",
	testMatch: "**/*.e2e.ts",
	outputDir: "./dist/results-web",
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	reporter: process.env.CI ? [["github"], ["list"]] : "list",
	use: {
		...devices["Desktop Chrome"],
		baseURL: `http://localhost:${PORTS.e2e.web}`,
		locale: "en-US",
		timezoneId: TIMEZONE,
		// The service worker would serve files behind Playwright's back.
		serviceWorkers: "block",
		trace: "retain-on-failure",
	},
	webServer: [webApp(PORTS.e2e), syncServer(PORTS.e2e)],
});

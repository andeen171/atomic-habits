import { defineConfig } from "@playwright/test";
import { TIMEZONE } from "./app";
import { SETS, contextFor } from "./capture/sets";
import { PORTS, syncServer, webApp } from "./servers";

/** Takes the screenshots of `screens/`; see `capture/screens.ts` for the list. */
export default defineConfig({
	testDir: "./capture",
	testMatch: "**/*.e2e.ts",
	outputDir: "./dist/results-capture",
	globalTeardown: "./capture/manifest.ts",
	fullyParallel: true,
	// Tall pages are slow to paint: with more browsers, a busy machine misses the timeouts.
	workers: 4,
	retries: 1,
	timeout: 60_000,
	reporter: "list",
	use: {
		baseURL: `http://localhost:${PORTS.capture.web}`,
		timezoneId: TIMEZONE,
		serviceWorkers: "block",
		actionTimeout: 15_000,
		contextOptions: { reducedMotion: "reduce" },
	},
	projects: Object.entries(SETS).map(([name, set]) => ({
		name,
		use: contextFor(set),
		grep: set.base ? /./ : /@variants/,
		grepInvert: set.mobile ? /@desktop-only/ : /@mobile-only/,
	})),
	webServer: [
		webApp(PORTS.capture),
		syncServer(PORTS.capture, {
			preload: "capture/server-clock.ts",
			// Offers the AI features, so their screens exist. No capture sends a request.
			env: { AI_BASE_URL: "http://127.0.0.1:9", AI_MODEL: "none" },
		}),
	],
});

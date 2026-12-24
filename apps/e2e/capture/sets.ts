import type { Locale } from "@atomic/core";
import { devices } from "@playwright/test";

/**
 * One folder of screenshots each. A base set has every screen; a variant set has the
 * screens marked `variants`, in the other language and the other theme (see the README).
 */
export interface CaptureSet {
	viewport: { width: number; height: number };
	mobile: boolean;
	locale: Locale;
	theme: "light" | "dark";
	base: boolean;
	/** Each set has its own account, because they run at the same time. */
	person: string;
}

const desktop = { viewport: { width: 1440, height: 900 }, mobile: false };
const mobile = { viewport: { width: 390, height: 844 }, mobile: true };

export const SETS: Record<string, CaptureSet> = {
	"desktop-en-light": { ...desktop, locale: "en", theme: "light", base: true, person: "Alex" },
	"mobile-pt-BR-dark": { ...mobile, locale: "pt-BR", theme: "dark", base: true, person: "Ana" },
	"desktop-pt-BR-dark": { ...desktop, locale: "pt-BR", theme: "dark", base: false, person: "Caio" },
	"mobile-en-light": { ...mobile, locale: "en", theme: "light", base: false, person: "Sam" },
};

/** The Playwright options of a set. */
export const contextFor = (set: CaptureSet) => ({
	// Desktop Chrome on both, only narrower: a phone's user agent changes nothing in the
	// layout, and one pixel per CSS pixel keeps the files small.
	...devices["Desktop Chrome"],
	viewport: set.viewport,
	hasTouch: set.mobile,
	locale: set.locale === "en" ? "en-US" : set.locale,
	colorScheme: set.theme,
	launchOptions: {
		// Repainting only part of a tile leaves slightly different pixels on every run.
		args: ["--disable-partial-raster"],
		// Native controls (`<input type="time">`) follow the browser, not the page's locale.
		env: { ...process.env, LANGUAGE: set.locale.replace("-", "_") },
	},
});

import path from "node:path";
import { fileURLToPath } from "node:url";
import type { PlaywrightTestConfig } from "@playwright/test";

type WebServer = Exclude<NonNullable<PlaywrightTestConfig["webServer"]>, unknown[]>;

const e2eDir = path.dirname(fileURLToPath(import.meta.url));
const appsDir = path.dirname(e2eDir);

export interface Ports {
	web: number;
	api: number;
}

/** The capture has its own ports, so it can run next to the tests. */
export const PORTS = {
	e2e: { web: 4310, api: 4311 },
	capture: { web: 4320, api: 4321 },
	native: { web: 4330 },
} as const;

/** Serves a built single-page app; both apps fall back to index.html. */
const preview = (outDir: string, port: number) =>
	`bunx vite preview --outDir ${outDir} --port ${port} --strictPort`;

/**
 * The production build of apps/web, pointed at the local sync server. It goes to
 * `dist/`, never to `apps/web/dist`, so nobody ships a bundle that talks to localhost.
 */
export function webApp(ports: Ports): WebServer {
	const outDir = path.join(e2eDir, "dist", `web-${ports.web}`);
	return {
		command: `bunx vite build --outDir ${outDir} && ${preview(outDir, ports.web)}`,
		cwd: path.join(appsDir, "web"),
		env: { VITE_SERVER_URL: `http://localhost:${ports.api}` },
		url: `http://localhost:${ports.web}`,
		// A server someone left running could be another build: fail instead of adopting it.
		reuseExistingServer: false,
		timeout: 180_000,
	};
}

/** The web build of apps/native. */
export function nativeApp(port: number): WebServer {
	const outDir = path.join(e2eDir, "dist", "native");
	return {
		command: `bunx expo export --platform web --output-dir ${outDir} && cd ../web && ${preview(outDir, port)}`,
		cwd: path.join(appsDir, "native"),
		env: { CI: "1", EXPO_NO_TELEMETRY: "1" },
		url: `http://localhost:${port}`,
		reuseExistingServer: false,
		timeout: 300_000,
	};
}

/** The real sync server on a database that starts empty on every run. */
export function syncServer(
	ports: Ports,
	opts: { preload?: string; env?: Record<string, string> } = {},
): WebServer {
	const db = path.join(e2eDir, "dist", `sync-${ports.api}.db`);
	const preload = opts.preload ? `--preload ${path.join(e2eDir, opts.preload)}` : "";
	return {
		// --no-env-file: a developer's apps/server/.env must not reach the tests.
		command: `mkdir -p ${path.dirname(db)} && rm -f ${db}* && bun --no-env-file ${preload} src/index.ts`,
		cwd: path.join(appsDir, "server"),
		env: {
			NODE_ENV: "test",
			PORT: String(ports.api),
			DATABASE_URL: `file:${db}`,
			BETTER_AUTH_SECRET: "e2e-only-secret-e2e-only-secret-00",
			BLOB_STORAGE: "off",
			...opts.env,
		},
		url: `http://localhost:${ports.api}/healthz`,
		reuseExistingServer: false,
		timeout: 60_000,
	};
}

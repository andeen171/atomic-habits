import { describe, expect, test } from "bun:test";
import { join } from "node:path";
import { FILTERED, type Needs, type Plan, gate, plan } from "../ci";

const jobs = (result: Plan) => FILTERED.filter((job) => result[job]);
const ALL = [...FILTERED];

describe("plan", () => {
	test.each([
		["docs only", ["docs/design.md", "apps/docs/src/a.md", "README.md", ".claude/skills/x.md"], []],
		["web only", ["apps/web/src/main.tsx"], ["web", "e2e"]],
		["native only", ["apps/native/app/_layout.tsx"], ["native", "e2e"]],
		["server only", ["apps/server/src/index.ts"], ["server", "e2e"]],
		["the recipes the server tests read", ["deploy/docker-compose.yml"], ["server"]],
		["e2e only", ["apps/e2e/tests/web/a.e2e.ts"], ["e2e"]],
		["scripts of the job that always runs", ["scripts/ui-lint-baseline.json"], []],
		["a preview workflow", [".github/workflows/android.yml"], []],
		["docs and native", ["docs/a.md", "apps/native/a.ts"], ["native", "e2e"]],
	])("%s", (_, files, expected) => {
		expect(jobs(plan(files))).toEqual(expected as typeof ALL);
	});

	test.each([
		"packages/core/src/index.ts",
		"bun.lock",
		"package.json",
		"biome.json",
		"bunfig.toml",
		"turbo.json",
		".github/workflows/ci.yml",
		"scripts/ci.ts",
		"scripts/__tests__/ci.test.ts",
		"apps/something-new/index.ts",
		"docs-tool/index.ts",
	])("%s runs everything, next to a doc too", (file) => {
		expect(jobs(plan(["docs/a.md", file]))).toEqual(ALL);
	});

	test("a push, or a PR where nothing was found, runs everything", () => {
		expect(jobs(plan())).toEqual(ALL);
		expect(jobs(plan([]))).toEqual(ALL);
	});
});

describe("gate", () => {
	/** The jobs of a run where the plan was `files` and every job it asked for passed. */
	const run = (files: string[] | undefined, results: Record<string, string> = {}): Needs => {
		const planned = plan(files);
		const outputs = Object.fromEntries(FILTERED.map((job) => [job, String(planned[job])]));
		const needs: Needs = { changes: { result: "success", outputs }, lint: { result: "success" } };
		for (const job of ["core", "server", "web", "native"] as const) {
			needs[job] = { result: planned[job] ? "success" : "skipped" };
		}
		for (const [job, result] of Object.entries(results)) needs[job] = { ...needs[job], result };
		return needs;
	};

	test("passes when the jobs the plan asked for passed", () => {
		expect(gate(run(undefined))).toEqual([]);
		expect(gate(run(["docs/a.md"]))).toEqual([]);
		expect(gate(run(["apps/native/a.ts"]))).toEqual([]);
	});

	test.each(["failure", "cancelled"])("fails on a job with %s", (result) => {
		expect(gate(run(undefined, { server: result }))).toEqual([`server: ${result}`]);
		expect(gate(run(["docs/a.md"], { lint: result }))).toEqual([`lint: ${result}`]);
	});

	test("fails on a job that was skipped and the plan asked for", () => {
		expect(gate(run(["apps/web/a.ts"], { web: "skipped" }))).toHaveLength(1);
		expect(gate(run(["docs/a.md"], { lint: "skipped" }))).toHaveLength(1);
	});

	test.each(["failure", "cancelled", "skipped"])("fails when the filter ends in %s", (result) => {
		const skipped = { result: "skipped" };
		const needs: Needs = {
			changes: { result, outputs: {} },
			lint: { result: "success" },
			core: skipped,
			server: skipped,
			web: skipped,
			native: skipped,
		};
		expect(gate(needs)).toHaveLength(5);
	});

	test("fails when the filter passed and wrote nothing", () => {
		const needs = run(["docs/a.md"]);
		needs.changes = { result: "success", outputs: {} };
		expect(gate(needs)).toHaveLength(4);
	});
});

describe("ci.yml", async () => {
	interface JobSpec {
		name: string;
		needs?: string | string[];
		if?: string;
		outputs?: Record<string, string>;
	}
	const file = join(import.meta.dir, "../../.github/workflows/ci.yml");
	const workflow = Bun.YAML.parse(await Bun.file(file).text()) as {
		on: Record<string, { paths?: unknown; "paths-ignore"?: unknown } | null>;
		jobs: Record<string, JobSpec>;
	};
	const { gate: gateJob, ...others } = workflow.jobs;

	test("the gate keeps the name the ruleset requires, and always runs", () => {
		expect(gateJob?.name).toBe("Lint, typecheck, test, build");
		expect(gateJob?.if).toBe("always()");
	});

	test("the gate waits for every job but the end-to-end tests", () => {
		const blocking = Object.keys(others).filter((job) => job !== "e2e");
		expect([...(gateJob?.needs ?? [])].sort()).toEqual(blocking.sort());
	});

	test("each filtered job reads its own output of the plan, and the rest has no condition", () => {
		expect(Object.keys(others.changes?.outputs ?? {}).sort()).toEqual([...FILTERED].sort());
		for (const [id, job] of Object.entries(others)) {
			const filtered = (FILTERED as readonly string[]).includes(id);
			expect([id, job.if]).toEqual([
				id,
				filtered ? `needs.changes.outputs.${id} == 'true'` : undefined,
			]);
		}
	});

	test("the workflow itself has no path filter", () => {
		for (const trigger of Object.values(workflow.on)) {
			expect(trigger?.paths ?? trigger?.["paths-ignore"]).toBeUndefined();
		}
	});
});

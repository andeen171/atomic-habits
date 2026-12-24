/**
 * The two decisions of `.github/workflows/ci.yml`: which jobs a change needs, and
 * whether the required check passes.
 *
 * bun scripts/ci.ts plan    writes `<job>=true|false` for each filtered job. When unsure, true
 * bun scripts/ci.ts gate    exits 1 unless every job passed or was skipped by the plan
 */
import { appendFileSync } from "node:fs";

export const FILTERED = ["core", "server", "web", "native", "e2e"] as const;
type Job = (typeof FILTERED)[number];
export type Plan = Record<Job, boolean>;

/**
 * What a path can affect; the first match wins. A path that is missing here runs
 * everything: `packages/core`, `bun.lock`, the root config, `ci.yml`, this script and
 * whatever is new.
 */
const AFFECTS: [RegExp, Job[]][] = [
	[/^apps\/web\//, ["web", "e2e"]],
	[/^apps\/native\//, ["native", "e2e"]],
	[/^apps\/server\//, ["server", "e2e"]],
	[/^apps\/e2e\//, ["e2e"]],
	// apps/server/test/deploy.test.ts reads these.
	[/^deploy\//, ["server"]],
	// `ui-lint` and the pen scripts, and their tests, are in the job that always runs.
	[/^scripts\/(?!ci\.ts$|__tests__\/ci\.test\.ts$)/, []],
	[/^(?:apps\/docs|docs|assets|\.agents|\.claude|\.codex)\//, []],
	[/^\.github\/workflows\/(?:android|android-release|desktop)\.yml$/, []],
	[/^(?:\.github\/)?[^/]+\.md$/, []],
];

/** `files`: the paths a PR changes. Without them (a push, or nothing found), everything runs. */
export function plan(files?: string[]): Plan {
	const jobs = new Set<Job>(files?.length ? [] : FILTERED);
	for (const file of files ?? []) {
		const rule = AFFECTS.find(([path]) => path.test(file));
		for (const job of rule ? rule[1] : FILTERED) jobs.add(job);
	}
	return Object.fromEntries(FILTERED.map((job) => [job, jobs.has(job)])) as Plan;
}

/** The `needs` context of the gate job. */
export type Needs = Record<string, { result: string; outputs?: Record<string, string> }>;

/** Why the required check fails; empty when it passes. */
export function gate(needs: Needs): string[] {
	const planned = needs.changes?.outputs ?? {};
	return Object.entries(needs).flatMap(([job, { result }]) => {
		if (result === "success") return [];
		if (result === "skipped" && planned[job] === "false") return [];
		return [result === "skipped" ? `${job}: skipped, and not by the plan` : `${job}: ${result}`];
	});
}

/** A PR is checked out as its merge commit, whose first parent is the target branch. */
function changedFiles(): string[] {
	const git = Bun.spawnSync(["git", "diff", "--name-only", "-z", "--no-renames", "HEAD^1", "HEAD"]);
	if (!git.success) throw new Error(git.stderr.toString());
	return git.stdout.toString().split("\0").filter(Boolean);
}

if (import.meta.main) {
	const command = process.argv[2];
	if (command === "plan") {
		const files = process.env.GITHUB_EVENT_NAME === "pull_request" ? changedFiles() : undefined;
		const lines = Object.entries(plan(files)).map(([job, run]) => `${job}=${run}\n`);
		console.log(`${files ? `${files.length} file(s) changed` : "a push: everything runs"}`);
		console.log(lines.join(""));
		if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, lines.join(""));
	} else if (command === "gate") {
		const needs: Needs = JSON.parse(process.env.NEEDS ?? "{}");
		for (const [job, { result }] of Object.entries(needs)) console.log(`${job}: ${result}`);
		const problems = needs.changes ? gate(needs) : ["NEEDS has no `changes` job"];
		for (const problem of problems) console.error(`::error::${problem}`);
		if (problems.length) process.exit(1);
	} else {
		console.error("usage: bun scripts/ci.ts plan|gate");
		process.exit(2);
	}
}

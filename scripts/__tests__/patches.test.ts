import { describe, expect, test } from "bun:test";
import { join } from "node:path";

const ROOT = join(import.meta.dir, "..", "..");
const { patchedDependencies } = await Bun.file(join(ROOT, "package.json")).json();

describe("patched dependencies", () => {
	// Bun drops a patch without an error when the version moves on. When this fails, read the patch
	// in `docs/stack.md`: remove it if the new version has the fix, or make it again.
	test.each(Object.keys(patchedDependencies))("%s is the installed version", async (key) => {
		const at = key.lastIndexOf("@");
		const manifest = join(ROOT, "node_modules", key.slice(0, at), "package.json");
		expect((await Bun.file(manifest).json()).version).toBe(key.slice(at + 1));
	});

	test("the server image copies the patches, or its install fails", async () => {
		const dockerfile = await Bun.file(join(ROOT, "apps/server/Dockerfile")).text();
		expect(dockerfile).toMatch(/^COPY patches patches\/$/m);
	});
});

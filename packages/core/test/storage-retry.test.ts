import { describe, expect, test } from "bun:test";
import { type KeyValueStorage, createMemoryStorage, retryTransient } from "../src/storage";

/** `retryTransient`: the native app's answer to a lookup race in expo-modules-core (TTK-1528). */

const coded = (code: string) => Object.assign(new Error(code), { code });
const isTransient = (error: unknown) => (error as { code?: string }).code === "TRANSIENT";

/** Rejects the first `failures` calls of every operation with `error`, before it does anything. */
function flaky(base: KeyValueStorage, failures: number, error: Error) {
	const calls: string[] = [];
	const guard = async <T>(name: string, operation: () => T | Promise<T>): Promise<T> => {
		calls.push(name);
		if (calls.filter((call) => call === name).length <= failures) throw error;
		return operation();
	};
	const storage: KeyValueStorage = {
		getItem: (key) => guard("getItem", () => base.getItem(key)),
		setItem: (key, value) => guard("setItem", () => base.setItem(key, value)),
		removeItem: (key) => guard("removeItem", () => base.removeItem(key)),
		keys: (prefix) => guard("keys", async () => (await base.keys?.(prefix)) ?? []),
	};
	return { storage, calls };
}

describe("retryTransient", () => {
	test("repeats every operation until it works", async () => {
		const base = createMemoryStorage({ "a:1": "one", "b:1": "other" });
		const kv = retryTransient(flaky(base, 4, coded("TRANSIENT")).storage, isTransient);
		expect(await kv.getItem("a:1")).toBe("one");
		await kv.setItem("a:2", "two");
		expect(await kv.keys?.("a:")).toEqual(["a:1", "a:2"]);
		await kv.removeItem("a:1");
		expect(base.getItem("a:1")).toBeNull();
		expect(base.getItem("a:2")).toBe("two");
	});

	test("gives up after five calls and rejects with the error", async () => {
		const { storage, calls } = flaky(createMemoryStorage(), 5, coded("TRANSIENT"));
		const kv = retryTransient(storage, isTransient);
		await expect(Promise.resolve(kv.setItem("a", "1"))).rejects.toThrow("TRANSIENT");
		expect(calls).toHaveLength(5);
	});

	test("does not repeat any other failure", async () => {
		const { storage, calls } = flaky(createMemoryStorage(), 1, coded("DISK_FULL"));
		const kv = retryTransient(storage, isTransient);
		await expect(Promise.resolve(kv.setItem("a", "1"))).rejects.toThrow("DISK_FULL");
		expect(calls).toHaveLength(1);
	});

	test("a storage without keys() stays without it", () => {
		const { keys: _keys, ...base } = createMemoryStorage();
		expect(retryTransient(base, isTransient).keys).toBeUndefined();
	});
});

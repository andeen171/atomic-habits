import { afterEach, describe, expect, spyOn, test } from "bun:test";
import { IDBFactory } from "fake-indexeddb";
import { createIndexedDbStorage } from "../src/storage";
import { type AtomicStore, createAtomicStore } from "../src/store";
import { NAME, T0, channelHub, dump, hydrated, recordingKv, settle } from "./support/persistence";

/**
 * Changes the disk doesn't have yet when the page closes (spec §2.6.5): a
 * synchronous copy per tab, merged into the next session. A page that dies is
 * a store whose IndexedDB writes never land; `localStorage` outlives it.
 */

const PREFIX = `${NAME}:unsaved:`;
const DAY = "2026-10-17";

/** A DOM `Storage` with a quota (characters), shared by every tab. */
function fakeLocalStorage(quota = Number.POSITIVE_INFINITY) {
	const map = new Map<string, string>();
	return {
		map,
		quota,
		get length() {
			return map.size;
		},
		key: (i: number) => [...map.keys()][i] ?? null,
		getItem: (key: string) => map.get(key) ?? null,
		setItem(key: string, value: string) {
			if (key.length + value.length > this.quota) throw new Error("QuotaExceededError");
			map.set(key, value);
		},
		removeItem: (key: string) => {
			map.delete(key);
		},
		copies: () => [...map.keys()].filter((key) => key.startsWith(PREFIX)),
	};
}

const spies: { mockRestore(): void }[] = [];
afterEach(() => {
	for (const spy of spies.splice(0)) spy.mockRestore();
});
const quiet = () => {
	spies.push(spyOn(console, "warn").mockImplementation(() => {}));
};

function device(local = fakeLocalStorage()) {
	const factory = new IDBFactory();
	const disk = () => createIndexedDbStorage({ indexedDB: factory, localStorage: null });
	/**
	 * A tab. `die()` closes it the way a browser does: no write started from then on
	 * lands. With `stillborn`, none ever does.
	 */
	const open = async (options: Parameters<typeof createAtomicStore>[0] = {}, stillborn = false) => {
		const kv = disk();
		let dead = stillborn;
		const never = new Promise<void>(() => {});
		const store = createAtomicStore({
			storage: {
				...kv,
				setItem: (key, value) => (dead ? never : kv.setItem(key, value)),
				removeItem: (key) => (dead ? never : kv.removeItem(key)),
			} as typeof kv,
			debounceMs: 100_000,
			now: () => T0 + 1_000_000,
			unsaved: () => local,
			...options,
		});
		await hydrated(store);
		return Object.assign(store, {
			die() {
				dead = true;
				void store.flush();
				store.dispose();
			},
		});
	};
	return { local, disk, open };
}

const habitWithLog = async (store: AtomicStore) => {
	const habit = store.getState().actions.createHabit({ name: "Read" });
	store.getState().actions.setCount(habit.id, "2026-10-01", 1);
	await store.flush();
	return habit;
};
const count = (store: AtomicStore, habitId: string, date = DAY) =>
	store.getState().data.logs[`${habitId}:${date}`]?.count;

describe("changes made right before the page closes", () => {
	test("the next session has them, writes them to the disk and removes the copy", async () => {
		const { local, open, disk } = device();
		const first = await open();
		const habit = await habitWithLog(first);
		expect(local.copies()).toEqual([]);

		first.getState().actions.setCount(habit.id, DAY, 1);
		first.getState().actions.updateSettings({ displayName: "Ana" });
		first.die();
		expect(local.copies()).toHaveLength(1);
		// Only what the disk lacks.
		const copy = JSON.parse(local.map.get(local.copies()[0] as string) as string);
		expect(Object.keys(copy.data)).toEqual(["logs"]);
		expect(Object.keys(copy.data.logs)).toEqual([`${habit.id}:${DAY}`]);
		expect(copy.settings).toEqual({ displayName: ["", "Ana"] });

		const second = await open();
		expect(count(second, habit.id)).toBe(1);
		expect(count(second, habit.id, "2026-10-01")).toBe(1);
		expect(second.getState().settings.displayName).toBe("Ana");
		await second.flush();
		expect(local.copies()).toEqual([]);
		expect(JSON.stringify(await dump(disk()))).toContain(`${habit.id}:${DAY}`);
	});

	test("closing again before the next session wrote anything still loses nothing", async () => {
		const { local, open } = device();
		const first = await open();
		const habit = await habitWithLog(first);
		first.getState().actions.setCount(habit.id, DAY, 1);
		first.die();
		const second = await open({}, true);
		// Saved again right away, not only when the page closes.
		expect(local.copies()).toHaveLength(1);
		second.die();
		expect(local.copies()).toHaveLength(1);
		expect(count(await open(), habit.id)).toBe(1);
	});

	test("a change made while an earlier write is still running is in the copy", async () => {
		const { local, open } = device();
		const store = await open();
		const habit = await habitWithLog(store);
		store.getState().actions.setCount(habit.id, DAY, 1);
		const writing = store.flush();
		store.getState().actions.setCount(habit.id, DAY, 2);
		const last = store.flush();
		await writing;
		expect(local.map.get(local.copies()[0] as string)).toContain('"count":2');
		await last;
		expect(local.copies()).toEqual([]);
	});

	test("pending keys come along, so the change is pushed", async () => {
		const { open } = device();
		const first = await open();
		first.getState().actions.setTracking(true);
		const habit = await habitWithLog(first);
		first.getState().actions.setSyncMeta({ pending: {} });
		await first.flush();
		first.getState().actions.setCount(habit.id, DAY, 1);
		first.die();
		const second = await open();
		expect(second.getState().sync.pending).toEqual({ [`logs/${habit.id}:${DAY}`]: true });
	});
});

describe("the copy never replaces newer data", () => {
	test("another tab's newer edit wins; an older one loses", async () => {
		const { open } = device();
		const a = await open();
		const habit = await habitWithLog(a);
		const b = await open({ now: () => T0 + 2_000_000 });
		a.getState().actions.setCount(habit.id, DAY, 1);
		a.getState().actions.updateHabit(habit.id, { name: "Older" });
		a.die();
		b.getState().actions.updateHabit(habit.id, { name: "Newer" });
		await b.flush();
		b.dispose();

		const next = await open();
		expect(next.getState().data.habits[habit.id]?.name).toBe("Newer");
		expect(count(next, habit.id)).toBe(1);
	});

	test("a record deleted later stays deleted", async () => {
		const { open } = device();
		const a = await open();
		const habit = await habitWithLog(a);
		const b = await open({ now: () => T0 + 2_000_000 });
		a.getState().actions.updateHabit(habit.id, { name: "Older" });
		a.die();
		b.getState().actions.deleteHabit(habit.id);
		await b.flush();
		b.dispose();
		expect((await open()).getState().data.habits[habit.id]?.deletedAt).not.toBeNull();
	});

	test("a setting changed since then keeps its new value; the others are applied", async () => {
		const { open } = device();
		const a = await open();
		await habitWithLog(a);
		const b = await open();
		a.getState().actions.updateSettings({ displayName: "Ana", weekStartsOn: 0 });
		a.die();
		b.getState().actions.updateSettings({ displayName: "Bia" });
		await b.flush();
		b.dispose();
		const { settings } = (await open()).getState();
		expect(settings.displayName).toBe("Bia");
		expect(settings.weekStartsOn).toBe(0);
	});

	test("two tabs closed together keep both changes", async () => {
		const { local, open } = device();
		const a = await open();
		const habit = await habitWithLog(a);
		const b = await open();
		a.getState().actions.setCount(habit.id, DAY, 1);
		b.getState().actions.setCount(habit.id, "2026-10-18", 2);
		a.die();
		b.die();
		expect(local.copies()).toHaveLength(2);
		const next = await open();
		expect(count(next, habit.id)).toBe(1);
		expect(count(next, habit.id, "2026-10-18")).toBe(2);
	});

	test("a tab that is open takes over the change of one that closed", async () => {
		const { local, open } = device();
		const listeners = new Set<(event: { key?: unknown }) => void>();
		const target = globalThis as unknown as Record<string, unknown>;
		const { addEventListener, removeEventListener } = globalThis;
		target.addEventListener = (type: string, fn: (event: { key?: unknown }) => void) => {
			if (type === "storage") listeners.add(fn);
		};
		target.removeEventListener = (_: string, fn: (event: { key?: unknown }) => void) => {
			listeners.delete(fn);
		};
		try {
			const a = await open();
			const habit = await habitWithLog(a);
			const b = await open({ crossTab: true });
			a.getState().actions.setCount(habit.id, DAY, 1);
			a.die();
			for (const listener of listeners) listener({ key: local.copies()[0] });
			expect(count(b, habit.id)).toBe(1);
			expect(local.copies()).toEqual([]);
			b.dispose();
		} finally {
			Object.assign(target, { addEventListener, removeEventListener });
		}
	});
});

describe("erasing the device", () => {
	for (const action of ["resetAll", "clearLocalData"] as const) {
		test(`${action} removes every copy at once and nothing comes back`, async () => {
			const { local, open, disk } = device();
			const a = await open();
			a.getState().actions.updateSettings({ displayName: "Private name" });
			const habit = await habitWithLog(a);
			const b = await open();
			a.getState().actions.createJournalEntry({
				kind: "note",
				date: DAY,
				answers: { text: "Private words" },
			});
			a.die();
			expect(JSON.stringify([...local.map])).toContain("Private words");
			b.getState().actions.setCount(habit.id, DAY, 1);
			void b.flush();

			b.getState().actions[action]();
			// Synchronously: the page may close right after the click.
			void b.flush();
			expect(local.copies()).toEqual([]);
			await b.flush();
			await settle();
			expect(local.copies()).toEqual([]);
			expect(JSON.stringify(await dump(disk()))).not.toContain("Private words");
			// `clearLocalData` keeps the settings.
			expect(b.getState().settings.displayName).toBe(action === "resetAll" ? "" : "Private name");
			b.dispose();
			const next = await open();
			expect(next.getState().data.habits).toEqual({});
			expect(next.getState().data.journal).toEqual({});
		});
	}
});

test("clearing the storage forgets the state it could copy", async () => {
	const { local, open } = device();
	const store = await open();
	await habitWithLog(store);
	(store as unknown as { persist: { clearStorage(): void } }).persist.clearStorage();
	await settle(20);
	void store.flush();
	expect(local.copies()).toEqual([]);
});

describe("a copy that can't be written or read", () => {
	test("no room, or no localStorage: the regular write still works", async () => {
		for (const unsaved of [
			() => fakeLocalStorage(10),
			() => {
				throw new Error("SecurityError");
			},
		]) {
			const { open } = device();
			const store = await open({ unsaved });
			const habit = await habitWithLog(store);
			store.dispose();
			expect((await open({ unsaved })).getState().data.habits[habit.id]?.name).toBe("Read");
		}
	});

	test("a damaged copy is dropped and the others are still merged", async () => {
		quiet();
		const { local, open } = device();
		const a = await open();
		const habit = await habitWithLog(a);
		a.getState().actions.setCount(habit.id, DAY, 1);
		a.die();
		const damaged = [
			'{"data":{"logs":',
			"null",
			"[]",
			'{"data":7,"settings":[1]}',
			'{"data":{"habits":{"x":3}}}',
		];
		damaged.forEach((raw, i) => local.map.set(`${PREFIX}bad${i}`, raw));
		const next = await open();
		expect(count(next, habit.id)).toBe(1);
		expect(Object.keys(next.getState().data.habits)).toEqual([habit.id]);
		await next.flush();
		expect(local.copies()).toEqual([]);
	});

	test("records of an older build are upgraded; collections of a newer one are kept", async () => {
		const { local, open } = device();
		const {
			goalHistory: _,
			emojiAuto: __,
			...old
		} = {
			...(await open()).getState().actions.createHabit({ name: "Old", emoji: "✨" }),
			id: "old",
		};
		local.map.set(
			`${PREFIX}old`,
			JSON.stringify({ data: { habits: { old }, moods: { m1: { id: "m1", updatedAt: T0 } } } }),
		);
		const state = (await open()).getState();
		expect(state.data.habits.old?.goalHistory).toEqual([]);
		expect(state.foreign.moods?.m1).toEqual({ id: "m1", updatedAt: T0 });
	});

	test("a session that couldn't read the disk leaves the copies for the next one", async () => {
		quiet();
		const { local, open } = device();
		const a = await open();
		const habit = await habitWithLog(a);
		a.getState().actions.setCount(habit.id, DAY, 1);
		a.die();
		const broken = recordingKv();
		broken.failReads = () => true;
		const blind = await open({ storage: broken });
		blind.getState().actions.createHabit({ name: "In memory" });
		void blind.flush();
		expect(local.copies()).toHaveLength(1);
		expect(count(await open(), habit.id)).toBe(1);
	});
});

test("live tabs don't pass a copy back and forth", async () => {
	const { local, open } = device();
	const hub = channelHub();
	const a = await open({ crossTab: hub.open() });
	const b = await open({ crossTab: hub.open() });
	const habit = await habitWithLog(a);
	await settle(20);
	b.getState().actions.setCount(habit.id, DAY, 1);
	await b.flush();
	await settle(20);
	expect(count(a, habit.id)).toBe(1);
	expect(local.copies()).toEqual([]);
	a.dispose();
	b.dispose();
});

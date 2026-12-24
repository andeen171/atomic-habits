import { createId } from "./ids";
import type { SyncRecovery } from "./persist-layout";

/**
 * A copy of the changes the disk doesn't have yet, in a synchronous storage
 * (web: localStorage). A browser stops running a page that closes or reloads
 * before an IndexedDB write starts, but keeps what was written synchronously.
 *
 * Each tab has its own key, so two tabs that close together don't replace each
 * other's copy. A tab removes its copy once the disk has the changes; the next
 * session (or another open tab) merges and removes one that was left behind.
 */

/** The part of the DOM's `Storage` a copy needs. */
export type SyncStorage = Pick<Storage, "length" | "key" | "getItem" | "setItem" | "removeItem">;

export interface UnsavedChanges {
	/** Changed records by collection and id. */
	data: Record<string, Record<string, unknown>>;
	/** Which of those records wait to be pushed. */
	pending: Record<string, true>;
	/** The tab recorded pending keys (it was signed in). */
	tracking: boolean;
	/** Changed settings, `[value on disk, new value]`: they carry no time of their own. */
	settings: Record<string, [unknown, unknown]>;
	recovering?: SyncRecovery;
}

export interface UnsavedCopies {
	/** Does this storage key hold a tab's copy? */
	owns(key: string): boolean;
	/** Is there a copy of this tab? */
	saved(): boolean;
	/** Replaces this tab's copy; null removes it. */
	save(changes: UnsavedChanges | null): void;
	/** Removes every tab's copy and returns the readable ones, unchecked. */
	take(): Record<string, unknown>[];
}

/** `open` runs on every use: reading `localStorage` itself can throw. */
export function createUnsavedCopies(open: () => SyncStorage, name: string): UnsavedCopies {
	const prefix = `${name}:unsaved:`;
	const own = prefix + createId();
	let saved = false;
	return {
		owns: (key) => key.startsWith(prefix),
		saved: () => saved,
		save(changes) {
			if (!changes && !saved) return;
			try {
				if (changes) open().setItem(own, JSON.stringify(changes));
				else open().removeItem(own);
				saved = changes !== null;
			} catch {
				// No room or no localStorage: the regular write is all there is.
			}
		},
		take() {
			const out: Record<string, unknown>[] = [];
			try {
				const storage = open();
				const keys: string[] = [];
				for (let i = 0; i < storage.length; i++) {
					const key = storage.key(i);
					if (key?.startsWith(prefix)) keys.push(key);
				}
				for (const key of keys) {
					const raw = storage.getItem(key);
					storage.removeItem(key);
					try {
						const value: unknown = JSON.parse(raw ?? "null");
						if (typeof value === "object" && value !== null) {
							out.push(value as Record<string, unknown>);
						}
					} catch {
						console.warn("[atomic] Dropped a damaged copy of unsaved changes");
					}
				}
			} catch {
				// No localStorage: no copies.
			}
			return out;
		},
	};
}

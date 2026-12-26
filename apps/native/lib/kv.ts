import { type KeyValueStorage, retryTransient } from "@atomic/core";
import Storage from "expo-sqlite/kv-store";

/**
 * On Android, `expo-modules-core` before 58.2.0 looks up native objects
 * without a lock (expo/expo#50855). A call that runs while another one adds
 * an object can miss its own database or statement and reject with one of
 * these codes, although both are alive. Start-up reads many keys at once, so
 * it is the likeliest moment. The lookup fails before the call does anything,
 * so repeating it is safe. Remove the retry once the app has the fix.
 */
const LOOKUP_RACE_CODES = new Set([
	"ERR_INVALID_SHARED_OBJECT_ID",
	"ERR_USING_RELEASED_SHARED_OBJECT",
]);

const isLookupRace = (error: unknown): boolean =>
	LOOKUP_RACE_CODES.has(String((error as { code?: unknown } | null)?.code));

/**
 * Durable key/value storage for the store, backed by SQLite on device.
 * Write failures reject (never swallowed): the persistence layer reports
 * them as `persistError` (spec §2.6.5).
 */
export const kv: KeyValueStorage = retryTransient(
	{
		getItem: (key) => Storage.getItemAsync(key),
		setItem: (key, value) => Storage.setItemAsync(key, value),
		removeItem: async (key) => {
			await Storage.removeItemAsync(key);
		},
		// Finds the split-layout slices (`atomic-habits:c:*`, spec §2.6.2).
		keys: async (prefix) => {
			const keys = await Storage.getAllKeysAsync();
			return keys.filter((key) => key.startsWith(prefix));
		},
	},
	isLookupRace,
);

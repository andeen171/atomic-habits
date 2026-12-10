import type { Locale } from "@atomic/core";
import { and, eq, ne } from "drizzle-orm";
import type { Database } from "../db";
import { account, session, user } from "../db/schema";
import { decodeJwtPayload } from "../lib/google";
import { requestLocale } from "../lib/locale";
import type { Logger } from "../lib/log";
import { revokeExportLinks } from "./export";

/**
 * Proof of the address arrived (a Google-verified ID token, a reset link
 * that reached the mailbox) for an account whose email was never verified,
 * or a first Google sign-in to an account with a password (TTK-1230).
 * Whatever was granted on the account's behalf before that proof is undone:
 *
 * - every sign-in method other than the password (a Google link made
 *   before the proof is not the owner's: the reset proves the mailbox, not
 *   that link). The password is the one just set (reset) or already gone
 *   (Google reclaim, which deletes every method first);
 * - outstanding export links (bearer URLs that need no session, so whoever
 *   created them could otherwise download the account as it is later);
 * - the AI consent (D67: consent is the owner's, given after proof).
 *
 * Synced data and photos stay. With email off every password account is
 * unverified, and the likeliest proof is the real owner on a new phone
 * (Google sign-in, or a reset after a forgotten password), for whom the
 * server copy is the only backup. Whoever held the account before can no
 * longer read any of it: sessions, password and links are gone.
 */
export async function forgetUnprovenGrants(db: Database, userId: string): Promise<void> {
	await db
		.delete(account)
		.where(and(eq(account.userId, userId), ne(account.providerId, "credential")));
	await revokeExportLinks(db, userId);
	await db
		.update(user)
		.set({ emailVerified: true, aiConsentAt: null, aiTranslate: false })
		.where(eq(user.id, userId));
}

/**
 * Google link guard (spec §4.5, D29, TTK-1230): Google proves the mailbox.
 *
 * Someone can sign up with another person's address and a password, and the
 * owner may even click "Confirm your email" without noticing. Better Auth
 * 1.7.10 refuses to link Google to an unverified account by default
 * (`requireLocalEmailVerified`), which locks the real owner out of their own
 * address, and links a verified one while keeping the password and every
 * session, which keeps whoever set that password in. Atomic instead treats
 * the first Google sign-in to an account that has a password, or whose
 * email was never verified, like a password reset: Google proved who owns
 * the mailbox, so nothing granted before that proof survives.
 *
 * 1. delete its existing sign-in methods (the password, any earlier link);
 * 2. revoke all of its sessions (every other device is signed out);
 * 3. revoke its export links, clear the AI consent and mark the email
 *    verified (`forgetUnprovenGrants`);
 * 4. when a password was removed, ask the owner for a new one in the app
 *    (`user.passwordPrompt`) and email them that it happened;
 * 5. continue linking: the owner signs in, and Security shows `hasPassword: false`.
 *
 * Synced data and photos stay. A verified Google-only account linking a
 * second Google identity keeps everything (nothing to take back).
 *
 * Linking to an existing account at all requires a Google-verified email
 * (`email_verified` in the ID token): `trustedProviders: ["google"]` would
 * otherwise link a Google account whose address Google never checked.
 * `createAuth`'s `verifyIdToken` already refuses such tokens, for sign-up
 * too; the check here is defense in depth.
 *
 * Runs as `databaseHooks.account.create.before`. A new user's first account
 * (sign-up through Google) passes untouched, and so does a later Google
 * sign-in (the account already exists, so nothing is created). Returning
 * false makes Better Auth answer "unable to link account".
 */
export function createGoogleLinkGuard(deps: {
	db: Database;
	log: Logger;
	/** Sends the "Google was linked" notice; null when email is off. */
	notify?: ((input: { to: string; locale: Locale }) => void) | null;
}) {
	const { db, log, notify } = deps;
	return async (
		data: {
			providerId?: unknown;
			userId?: unknown;
			idToken?: unknown;
		},
		headers?: Headers | null,
	): Promise<false | undefined> => {
		if (data.providerId !== "google" || typeof data.userId !== "string") return undefined;
		const userId = data.userId;
		const existing = await db
			.select({ providerId: account.providerId, password: account.password })
			.from(account)
			.where(eq(account.userId, userId));
		if (existing.length === 0) return undefined; // sign-up through Google
		const claims = typeof data.idToken === "string" ? decodeJwtPayload(data.idToken) : null;
		if (claims?.email_verified !== true) {
			log.warn({ msg: "google.link", outcome: "refused", reason: "unverified_google_email" });
			return false;
		}
		const [owner] = await db
			.select({ verified: user.emailVerified, email: user.email })
			.from(user)
			.where(eq(user.id, userId));
		if (!owner) return undefined;
		const hadPassword = existing.some(
			(method) => method.providerId === "credential" && Boolean(method.password),
		);
		if (owner.verified && !hadPassword) return undefined;
		// Google just proved the mailbox: no access granted before this proof survives.
		await db.delete(account).where(eq(account.userId, userId));
		await db.delete(session).where(eq(session.userId, userId));
		await forgetUnprovenGrants(db, userId);
		if (hadPassword) {
			await db.update(user).set({ passwordPrompt: true }).where(eq(user.id, userId));
			notify?.({ to: owner.email, locale: requestLocale({ headers }) });
		}
		log.info({
			msg: "google.link",
			outcome: "reclaimed",
			reason: owner.verified ? "password" : "unverified",
			removed: existing.length,
		});
		return undefined;
	};
}

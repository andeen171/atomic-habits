import type { AccountInfo, ExportLink, RevokeResult, SessionInfo } from "@atomic/core";
import { TRPCError } from "@trpc/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { hasPassword } from "../../account/delete-guard";
import { EXPORT_LINK_LIMIT, createExportLink } from "../../account/export";
import { PASSWORD_MAX, PASSWORD_MIN } from "../../account/pages";
import { listSessions, revokeOtherSessions, revokeSession } from "../../account/sessions";
import { getUsage } from "../../account/usage";
import { account, user } from "../../db/schema";
import { bearerOnlyHeaders } from "../../lib/request";
import { AtomicCause, enforceRateLimit, protectedProcedure, router } from "../init";

/** Better Auth's `session.freshAge` (`lib/auth.ts`): a sign-in in the last 10 minutes. */
export const FRESH_SESSION_MS = 10 * 60_000;
/** `account.setPassword` attempts per user. */
export const SET_PASSWORD_LIMIT = { max: 10, windowMs: 60 * 60_000 } as const;

/**
 * `account.*` (spec §4.3): the signed-in user's account, devices and data
 * export. Sessions are ids only (never tokens or IPs); deleting the account
 * and changing the password stay on Better Auth (`/delete-user`,
 * `/change-password`). Setting a first password goes through
 * `account.setPassword`, which reaches Better Auth's server-only endpoint.
 */
export const accountRouter = router({
	/** `GET /trpc/account.get`: profile, sign-in methods, AI consent, plan and usage. */
	get: protectedProcedure.query(async ({ ctx }): Promise<AccountInfo> => {
		const { db, entitlements, now } = ctx.services;
		const userId = ctx.user.id;
		const [row] = await db.select().from(user).where(eq(user.id, userId));
		if (!row) throw new TRPCError({ code: "UNAUTHORIZED", message: "Authentication required" });
		const methods = await db
			.select({ providerId: account.providerId, password: account.password })
			.from(account)
			.where(eq(account.userId, userId));
		const password = methods.some((m) => m.providerId === "credential" && Boolean(m.password));
		const [plan, usage] = await Promise.all([
			entitlements.get(userId),
			getUsage(db, userId, now()),
		]);
		return {
			id: row.id,
			email: row.email,
			name: row.name,
			emailVerified: row.emailVerified,
			createdAt: row.createdAt.getTime(),
			providers: [...new Set(methods.map((m) => m.providerId))].sort(),
			hasPassword: password,
			passwordPrompt: row.passwordPrompt && !password,
			ai: { consentAt: row.aiConsentAt?.getTime() ?? null, translate: row.aiTranslate },
			entitlements: plan,
			usage,
		};
	}),

	/**
	 * `POST /trpc/account.setPassword {password}`: a password for an account
	 * that has none (Google-only, or a Google link removed it; TTK-1230,
	 * TTK-1237). Needs a sign-in in the last 10 minutes, like deleting a
	 * password-less account: a token copied off a device later can't add a
	 * way in that outlives the session. 403 `reason: "reauth"` otherwise,
	 * 409 `reason: "password_set"` when the account already has one.
	 */
	setPassword: protectedProcedure
		.input(z.object({ password: z.string().min(PASSWORD_MIN).max(PASSWORD_MAX) }))
		.use(({ ctx, next }) => {
			enforceRateLimit(
				ctx,
				"account.setPassword",
				ctx.user.id,
				SET_PASSWORD_LIMIT.max,
				SET_PASSWORD_LIMIT.windowMs,
			);
			return next();
		})
		.mutation(async ({ ctx, input }): Promise<{ ok: true }> => {
			const { db, auth, now } = ctx.services;
			const userId = ctx.user.id;
			if (await hasPassword(db, userId)) {
				throw new TRPCError({
					code: "CONFLICT",
					message: "The account already has a password",
					cause: new AtomicCause("password_set"),
				});
			}
			const signedInAt = new Date(ctx.session.session.createdAt).getTime();
			if (now() - signedInAt >= FRESH_SESSION_MS) {
				throw new TRPCError({
					code: "FORBIDDEN",
					message: "Sign in again to create a password",
					cause: new AtomicCause("reauth"),
				});
			}
			await auth.api.setPassword({
				body: { newPassword: input.password },
				headers: bearerOnlyHeaders(ctx.headers),
			});
			await db.update(user).set({ passwordPrompt: false }).where(eq(user.id, userId));
			return { ok: true };
		}),

	/** `POST /trpc/account.dismissPasswordPrompt`: "Not now" on "Create a new password". */
	dismissPasswordPrompt: protectedProcedure.mutation(async ({ ctx }): Promise<{ ok: true }> => {
		await ctx.services.db
			.update(user)
			.set({ passwordPrompt: false })
			.where(eq(user.id, ctx.user.id));
		return { ok: true };
	}),

	/** `GET /trpc/account.sessions`: signed-in devices, the current one first. */
	sessions: protectedProcedure.query(
		({ ctx }): Promise<SessionInfo[]> =>
			listSessions(ctx.services.db, ctx.user.id, ctx.session.session.id, ctx.services.now()),
	),

	/** `POST /trpc/account.revokeSession {id}`: sign one device out. */
	revokeSession: protectedProcedure.input(z.object({ id: z.string().min(1).max(200) })).mutation(
		async ({ ctx, input }): Promise<RevokeResult> => ({
			revoked: await revokeSession(ctx.services.db, ctx.user.id, input.id),
		}),
	),

	/** `POST /trpc/account.revokeOtherSessions`: every device but this one. */
	revokeOtherSessions: protectedProcedure.mutation(
		async ({ ctx }): Promise<RevokeResult> => ({
			revoked: await revokeOtherSessions(ctx.services.db, ctx.user.id, ctx.session.session.id),
		}),
	),

	/** `POST /trpc/account.exportLink`: a single-use, 10-minute download link (3/hour). */
	exportLink: protectedProcedure
		.use(({ ctx, next }) => {
			enforceRateLimit(
				ctx,
				"account.exportLink",
				ctx.user.id,
				EXPORT_LINK_LIMIT.max,
				EXPORT_LINK_LIMIT.windowMs,
			);
			return next();
		})
		.mutation(
			({ ctx }): Promise<ExportLink> =>
				createExportLink(ctx.services.db, ctx.user.id, ctx.baseUrl, ctx.services.now()),
		),
});

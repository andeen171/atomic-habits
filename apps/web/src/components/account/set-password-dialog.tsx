import { accountController } from "@/lib/account";
import { useT } from "@/lib/messages";
import { accountErrorKey } from "@atomic/core";
import { useAccountState } from "@atomic/core/react";
import { CircleAlert } from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "../ui/button";
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader } from "../ui/dialog";
import { Field } from "../ui/field";
import { Spinner } from "./account-ui";
import { PasswordInput } from "./password-input";

/**
 * A first password for an account without one (TTK-1230, TTK-1237).
 *
 * - `prompt`: "Create a new password", shown once a Google sign-in removed
 *   the account's password (`account.passwordPrompt`). "Not now" (or
 *   closing) hides it on every device.
 * - `create`: Account → Security → "Create password" (Google-only accounts).
 *
 * The server needs a sign-in in the last 10 minutes; past that the dialog
 * says to sign in again with Google. Owner: T5.
 */
export function SetPasswordDialog({
	mode,
	open,
	onOpenChange,
}: {
	mode: "prompt" | "create";
	open: boolean;
	onOpenChange(open: boolean): void;
}) {
	const { t } = useT();
	const [pending, setPending] = useState(false);
	const prompt = mode === "prompt";

	const later = () => {
		onOpenChange(false);
		if (prompt) void accountController.dismissPasswordPrompt().catch(() => {});
	};

	return (
		<Dialog open={open} onOpenChange={(next) => !pending && (next ? onOpenChange(true) : later())}>
			<DialogContent size="sm" hideClose={pending}>
				<DialogHeader
					title={t(prompt ? "account.passwordPrompt.title" : "account.createPassword")}
					description={t(prompt ? "account.passwordPrompt.body" : "account.noPassword")}
				/>
				{open ? (
					<SetPasswordForm
						pending={pending}
						setPending={setPending}
						cancelLabel={t(prompt ? "account.passwordPrompt.later" : "common.cancel")}
						onDone={() => onOpenChange(false)}
						onCancel={later}
					/>
				) : null}
			</DialogContent>
		</Dialog>
	);
}

/** Opens "Create a new password" by itself while the account asks for one. */
export function PasswordPrompt() {
	const { account } = useAccountState(accountController);
	const asked = Boolean(account?.passwordPrompt && !account.hasPassword);
	const [closed, setClosed] = useState(false);
	// Asked again later (another Google link): show it again.
	useEffect(() => {
		if (!asked) setClosed(false);
	}, [asked]);
	return (
		<SetPasswordDialog
			mode="prompt"
			open={asked && !closed}
			onOpenChange={(next) => setClosed(!next)}
		/>
	);
}

function SetPasswordForm({
	pending,
	setPending,
	cancelLabel,
	onDone,
	onCancel,
}: {
	pending: boolean;
	setPending(pending: boolean): void;
	cancelLabel: string;
	onDone(): void;
	onCancel(): void;
}) {
	const { t } = useT();
	const email = useAccountState(accountController).account?.email ?? "";
	const [password, setPassword] = useState("");
	const [error, setError] = useState<string | null>(null);

	const submit = async (event: FormEvent) => {
		event.preventDefault();
		if (pending) return;
		if (password.length < 8) {
			setError(t("account.errors.passwordTooShort"));
			return;
		}
		setPending(true);
		setError(null);
		try {
			await accountController.setPassword(password);
			toast.success(t("account.passwordCreated"));
			onDone();
		} catch (caught) {
			const key = accountErrorKey(caught);
			setError(t(key === "account.errors.reauthRequired" ? "account.createPasswordReauth" : key));
		} finally {
			setPending(false);
		}
	};

	return (
		<form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
			<DialogBody className="flex flex-col gap-4 pt-2">
				{/* Lets password managers file the new password under the right account. */}
				<input type="text" name="username" autoComplete="username" value={email} hidden readOnly />
				<Field label={t("account.newPassword")} hint={t("account.passwordHint")}>
					{(props) => (
						<PasswordInput
							{...props}
							autoComplete="new-password"
							required
							minLength={8}
							maxLength={128}
							value={password}
							disabled={pending}
							onChange={(event) => setPassword(event.target.value)}
						/>
					)}
				</Field>
				{error ? (
					<p
						role="alert"
						className="flex items-start gap-2.5 rounded-xl bg-danger-soft px-3.5 py-3 text-ink text-small"
					>
						<CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-danger" />
						{error}
					</p>
				) : null}
			</DialogBody>
			<DialogFooter>
				<Button variant="secondary" disabled={pending} onClick={onCancel}>
					{cancelLabel}
				</Button>
				<Button type="submit" disabled={pending || !password}>
					{pending ? <Spinner /> : null}
					{t("account.createPassword")}
				</Button>
			</DialogFooter>
		</form>
	);
}

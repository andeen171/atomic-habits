import { Sheet } from "@/components/sheet/sheet";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { accountController } from "@/lib/account";
import { haptics } from "@/lib/haptics";
import { useT } from "@/lib/i18n";
import { makeStyles } from "@/lib/theme";
import { showToast } from "@/lib/ui-store";
import { accountErrorKey } from "@atomic/core";
import { useAccountState } from "@atomic/core/react";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { InlineError } from "./account-ui";
import { PasswordField } from "./password-field";

/**
 * A first password for an account without one (TTK-1230, TTK-1237).
 *
 * - `prompt`: "Create a new password", shown once a Google sign-in removed
 *   the account's password (`account.passwordPrompt`). "Not now" (or
 *   closing) hides it on every device.
 * - `create`: Account → Security → "Create password" (Google-only accounts).
 *
 * The server needs a sign-in in the last 10 minutes; past that the sheet
 * says to sign in again with Google. Owner: T5.
 */
export function SetPasswordSheet({
	mode,
	open,
	onClose,
}: {
	mode: "prompt" | "create";
	open: boolean;
	onClose(): void;
}) {
	const t = useT();
	const styles = useStyles();
	const prompt = mode === "prompt";
	const [password, setPassword] = useState("");
	const [error, setError] = useState<string | null>(null);
	const [pending, setPending] = useState(false);

	const reset = () => {
		setPassword("");
		setError(null);
	};

	const later = () => {
		if (pending) return;
		onClose();
		if (prompt) void accountController.dismissPasswordPrompt().catch(() => {});
	};

	const submit = async () => {
		if (pending || !password) return;
		if (password.length < 8) {
			setError(t.t("account.errors.passwordTooShort"));
			return;
		}
		setPending(true);
		setError(null);
		try {
			await accountController.setPassword(password);
			haptics.success();
			showToast(t.t("account.passwordCreated"), { tone: "success" });
			onClose();
		} catch (caught) {
			haptics.warning();
			const key = accountErrorKey(caught);
			setError(t.t(key === "account.errors.reauthRequired" ? "account.createPasswordReauth" : key));
		} finally {
			setPending(false);
		}
	};

	return (
		<Sheet
			open={open}
			onClose={later}
			onClosed={reset}
			title={t.t(prompt ? "account.passwordPrompt.title" : "account.createPassword")}
			closeButton
			scroll
			testID="set-password-sheet"
			footer={
				<View style={styles.footer}>
					<Button
						label={t.t("account.createPassword")}
						size="lg"
						loading={pending}
						disabled={!password}
						onPress={() => void submit()}
						testID="set-password-submit"
					/>
					<Button
						label={t.t(prompt ? "account.passwordPrompt.later" : "common.cancel")}
						variant="ghost"
						size="md"
						disabled={pending}
						onPress={later}
						testID="set-password-later"
					/>
				</View>
			}
		>
			<View style={styles.body}>
				<Text variant="small" tone="muted">
					{t.t(prompt ? "account.passwordPrompt.body" : "account.noPassword")}
				</Text>
				<PasswordField
					label={t.t("account.newPassword")}
					hint={t.t("account.passwordHint")}
					value={password}
					onChangeText={setPassword}
					editable={!pending}
					maxLength={128}
					autoComplete="new-password"
					textContentType="newPassword"
					returnKeyType="go"
					onSubmitEditing={() => void submit()}
					testID="set-password-new"
				/>
				{error ? <InlineError>{error}</InlineError> : null}
			</View>
		</Sheet>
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
	return <SetPasswordSheet mode="prompt" open={asked && !closed} onClose={() => setClosed(true)} />;
}

const useStyles = makeStyles(() => ({
	body: { gap: 14, paddingBottom: 8 },
	footer: { gap: 6 },
}));

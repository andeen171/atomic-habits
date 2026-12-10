import { Plus, X } from "@/components/icons";
import { Text } from "@/components/ui/text";
import { haptics } from "@/lib/haptics";
import { useT } from "@/lib/i18n";
import { useReduceMotion } from "@/lib/motion";
import { makeStyles, useTheme } from "@/lib/theme";
import { type ReactNode, createContext, useContext, useState } from "react";
import { Pressable, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";

/** Inside a compact group, closed fields are small "+ Label" chips that wrap in a row. */
const CompactContext = createContext(false);

export interface OptionalFieldProps {
	/** The field's name: the tile's title, then the label above the input. */
	label: string;
	/** One line on what it is for, shown on the closed tile. */
	hint: string;
	/** Whether the field holds something: a filled field is always open. */
	filled: boolean;
	/** Empties the field; the tile closes again. */
	onClear: () => void;
	/**
	 * The input, without its own label. `autoFocus` is true right after the
	 * tile was opened by a tap, so the keyboard comes up on the new field.
	 */
	children: (props: { autoFocus: boolean }) => ReactNode;
	/** Shown under the input while open (e.g. "make it a setup task"). */
	footer?: ReactNode;
	testID?: string;
}

/**
 * An optional habit detail (spec: progressive disclosure in the editor). Closed,
 * it is a quiet dashed "+" tile with the concept and its one-line hint — the
 * same look as an empty slot of the habit's blueprint board — so nothing reads
 * as required. A tap opens the input; "Remove" empties and closes it again.
 */
export function OptionalField({
	label,
	hint,
	filled,
	onClear,
	children,
	footer,
	testID,
}: OptionalFieldProps) {
	const t = useT();
	const { colors } = useTheme();
	const styles = useStyles();
	const reduceMotion = useReduceMotion();
	const compact = useContext(CompactContext);
	// Once open it stays open while the text is edited (even emptied), until "Remove".
	const [opened, setOpened] = useState(filled);
	const [tapped, setTapped] = useState(false);
	const open = filled || opened;

	if (!open && compact) {
		return (
			<Pressable
				onPress={() => {
					haptics.selection();
					setOpened(true);
					setTapped(true);
				}}
				accessibilityRole="button"
				accessibilityLabel={t.x("editor.addField", { field: label })}
				accessibilityHint={hint}
				hitSlop={4}
				style={({ pressed }) => [styles.chip, pressed && styles.tilePressed]}
				testID={testID ? `${testID}-add` : undefined}
			>
				<Plus size={14} color={colors.textMuted} strokeWidth={2.4} />
				<Text variant="small" weight="medium">
					{label}
				</Text>
			</Pressable>
		);
	}

	if (!open) {
		return (
			<Pressable
				onPress={() => {
					haptics.selection();
					setOpened(true);
					setTapped(true);
				}}
				accessibilityRole="button"
				accessibilityLabel={t.x("editor.addField", { field: label })}
				accessibilityHint={hint}
				style={({ pressed }) => [styles.tile, pressed && styles.tilePressed]}
				testID={testID ? `${testID}-add` : undefined}
			>
				<View style={styles.plus}>
					<Plus size={14} color={colors.textMuted} strokeWidth={2.4} />
				</View>
				<View style={styles.tileText}>
					<Text weight="medium" style={styles.tileTitle}>
						{label}
					</Text>
					<Text variant="small" tone="muted">
						{hint}
					</Text>
				</View>
			</Pressable>
		);
	}

	return (
		<Animated.View
			entering={reduceMotion || !tapped ? undefined : FadeIn.duration(180)}
			style={[styles.open, compact && styles.openCompact]}
			testID={testID}
		>
			<View style={styles.header}>
				<Text variant="small" weight="medium" tone="muted" style={styles.label}>
					{label}
				</Text>
				<Pressable
					onPress={() => {
						haptics.selection();
						onClear();
						setOpened(false);
						setTapped(false);
					}}
					hitSlop={10}
					accessibilityRole="button"
					accessibilityLabel={t.x("editor.removeField", { field: label })}
					style={({ pressed }) => [styles.remove, pressed && { opacity: 0.6 }]}
					testID={testID ? `${testID}-remove` : undefined}
				>
					<X size={13} color={colors.textMuted} strokeWidth={2.4} />
					<Text variant="tiny" weight="medium" tone="muted">
						{t.x("editor.remove")}
					</Text>
				</Pressable>
			</View>
			{children({ autoFocus: tapped })}
			{footer}
		</Animated.View>
	);
}

/**
 * A stack of optional fields. `compact`: closed ones are chips wrapping in a
 * row (the quick form), open ones take the full width.
 */
export function OptionalGroup({ compact, children }: { compact?: boolean; children: ReactNode }) {
	const styles = useStyles();
	return (
		<CompactContext.Provider value={Boolean(compact)}>
			<View style={compact ? styles.groupCompact : styles.group}>{children}</View>
		</CompactContext.Provider>
	);
}

const useStyles = makeStyles((t) => ({
	tile: {
		flexDirection: "row",
		alignItems: "flex-start",
		gap: 12,
		minHeight: 52,
		paddingHorizontal: 14,
		paddingVertical: 10,
		borderRadius: t.radii.md,
		borderWidth: 1,
		borderStyle: "dashed",
		borderColor: t.colors.borderStrong,
		backgroundColor: t.colors.sunken,
	},
	tilePressed: { backgroundColor: t.colors.hover },
	plus: {
		width: 22,
		height: 22,
		borderRadius: 11,
		marginTop: 1,
		alignItems: "center",
		justifyContent: "center",
		backgroundColor: t.colors.surface,
		borderWidth: 1,
		borderColor: t.colors.borderStrong,
	},
	tileText: { flex: 1, minWidth: 0, gap: 1 },
	tileTitle: { lineHeight: 20 },
	open: { gap: 6 },
	header: { flexDirection: "row", alignItems: "center", gap: 8, minHeight: 22 },
	label: { flex: 1 },
	remove: {
		flexDirection: "row",
		alignItems: "center",
		gap: 3,
		paddingHorizontal: 8,
		paddingVertical: 3,
		borderRadius: 999,
		backgroundColor: t.colors.sunken,
	},
	group: { gap: 10 },
	groupCompact: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
	openCompact: { width: "100%", marginBottom: 4 },
	chip: {
		flexDirection: "row",
		alignItems: "center",
		gap: 6,
		minHeight: 36,
		paddingHorizontal: 12,
		borderRadius: 999,
		borderWidth: 1,
		borderStyle: "dashed",
		borderColor: t.colors.borderStrong,
		backgroundColor: t.colors.sunken,
	},
}));

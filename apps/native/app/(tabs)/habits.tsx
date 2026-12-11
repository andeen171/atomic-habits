import { EmptyState } from "@/components/empty-state";
import { HabitCard } from "@/components/habit/habit-card";
import { Archive, ChevronLeft, ChevronRight, Plus } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Screen, ScreenTitle } from "@/components/ui/screen";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Text } from "@/components/ui/text";
import { useT } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";
import { type HabitsFilter, ui, useUI } from "@/lib/ui-store";
import type { Identity } from "@atomic/core";
import { useAllHabitStats, useAtomic, useHabits, useLogIndex } from "@atomic/core/react";
import { router } from "expo-router";
import { useMemo } from "react";
import { Pressable, View } from "react-native";

type Filter = HabitsFilter;

const liveIdentity = (identity: Identity | undefined) =>
	identity && !identity.deletedAt ? identity : undefined;

export default function HabitsScreen() {
	const t = useT();
	const { colors } = useTheme();
	const filter = useUI((s) => s.habitsFilter);
	const setFilter = ui.showHabitsFilter;
	const live = useHabits();
	const archived = useHabits({ archived: true });
	const identities = useAtomic((s) => s.data.identities);
	const index = useLogIndex();
	const list = useMemo(() => {
		if (filter === "archived") return archived;
		if (filter === "all") return live;
		return live.filter((h) => h.kind === filter);
	}, [filter, live, archived]);
	const stats = useAllHabitStats(list);

	const emptyCopy =
		filter === "archived"
			? { title: t.t("habits.emptyArchived"), body: undefined }
			: { title: t.t("habits.empty"), body: t.t("habits.emptyBody") };

	return (
		<Screen tab testID="habits-screen">
			<ScreenTitle
				title={t.t("habits.title")}
				subtitle={t.t("habits.subtitle")}
				right={
					<Button
						label={t.t("habits.new")}
						icon={Plus}
						size="sm"
						variant="ink"
						onPress={() => router.push("/habit/editor")}
						testID="habits-new"
					/>
				}
			/>
			{filter === "archived" ? (
				<Pressable
					onPress={() => setFilter("all")}
					hitSlop={8}
					accessibilityRole="button"
					style={({ pressed }) => [styles.backRow, pressed && { opacity: 0.7 }]}
					testID="habits-archived-back"
				>
					<ChevronLeft size={18} color={colors.accent} />
					<Text variant="small" weight="semibold" tone="accent">
						{t.x("habits.backToActive")}
					</Text>
				</Pressable>
			) : (
				<SegmentedControl<Filter>
					value={filter}
					onChange={setFilter}
					segments={[
						{ value: "all", label: t.t("habits.filter.all") },
						{ value: "build", label: t.t("habits.filter.build") },
						{ value: "break", label: t.t("habits.filter.break") },
					]}
					style={{ marginBottom: 18 }}
				/>
			)}
			{list.length === 0 ? (
				<EmptyState
					compact
					title={emptyCopy.title}
					body={emptyCopy.body}
					action={
						filter === "archived" ? undefined : (
							<Button
								label={t.t("habits.new")}
								icon={Plus}
								size="lg"
								onPress={() => router.push("/habit/editor")}
							/>
						)
					}
				/>
			) : (
				<View>
					<Text variant="label" style={{ marginBottom: 10 }}>
						{t.tp("common.habits", list.length)}
					</Text>
					{list.map((habit) => (
						<HabitCard
							key={habit.id}
							habit={habit}
							stats={stats.get(habit.id)}
							identity={liveIdentity(habit.identityId ? identities[habit.identityId] : undefined)}
							index={index}
						/>
					))}
				</View>
			)}
			{filter !== "archived" && archived.length > 0 ? (
				<Pressable
					onPress={() => setFilter("archived")}
					accessibilityRole="button"
					style={({ pressed }) => [styles.archivedLink, pressed && { opacity: 0.7 }]}
					testID="habits-view-archived"
				>
					<Archive size={16} color={colors.textMuted} />
					<Text variant="small" weight="medium" tone="muted" style={{ flex: 1 }} numberOfLines={1}>
						{t.x("habits.archivedLink", { count: t.number(archived.length) })}
					</Text>
					<ChevronRight size={16} color={colors.textSubtle} />
				</Pressable>
			) : null}
		</Screen>
	);
}

const styles = {
	backRow: {
		flexDirection: "row",
		alignItems: "center",
		gap: 4,
		alignSelf: "flex-start",
		minHeight: 36,
		marginBottom: 14,
	},
	archivedLink: {
		flexDirection: "row",
		alignItems: "center",
		gap: 10,
		minHeight: 48,
		marginTop: 8,
		paddingHorizontal: 4,
	},
} as const;

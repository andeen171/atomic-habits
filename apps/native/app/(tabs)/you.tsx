import { AccountRow } from "@/components/account/account-row";
import {
	ChartColumn,
	ChevronRight,
	ClipboardList,
	Cloud,
	CloudAlert,
	Fingerprint,
	Flame,
	type LucideIcon,
	NotebookPen,
	Settings,
} from "@/components/icons";
import { Card } from "@/components/ui/card";
import { ListGroup, ListRow } from "@/components/ui/list-row";
import { PressableScale } from "@/components/ui/pressable-scale";
import { Screen, ScreenTitle } from "@/components/ui/screen";
import { SectionLabel } from "@/components/ui/section-label";
import { Text } from "@/components/ui/text";
import { useT } from "@/lib/i18n";
import { syncController } from "@/lib/sync";
import { makeStyles, useTheme } from "@/lib/theme";
import { addDays } from "@atomic/core";
import {
	useAllHabitStats,
	useAllHabits,
	useAtomic,
	useIdentityStats,
	useJournal,
	useScorecard,
	useSyncState,
	useToday,
} from "@atomic/core/react";
import { type Href, router } from "expo-router";
import { type ReactNode, useMemo } from "react";
import { View } from "react-native";

/**
 * The You hub: a compact stats strip, then the sections that don't have a
 * tab of their own (Identity, Journal, Insights, Scorecard) as a grid of
 * tiles with a live one-line summary each, then account and settings.
 */
export default function YouScreen() {
	const t = useT();
	const { colors, habit: toneOf } = useTheme();
	const styles = useStyles();
	const today = useToday();
	const name = useAtomic((s) => s.settings.displayName.trim());
	const habits = useAllHabits();
	const stats = useAllHabitStats(habits);
	const identities = useIdentityStats();
	const journal = useJournal();
	const scorecard = useScorecard();
	const sync = useSyncState(syncController);

	const totals = useMemo(() => {
		let votes = 0;
		let best = 0;
		let rate = 0;
		let rated = 0;
		for (const habit of habits) {
			const s = stats.get(habit.id);
			if (!s) continue;
			votes += s.votes;
			if (habit.archivedAt) continue;
			if (habit.kind === "build" && s.streak.unit === "days")
				best = Math.max(best, s.streak.current);
			if (s.last30.total > 0) {
				rate += s.last30.rate;
				rated++;
			}
		}
		return {
			votes,
			best,
			active: habits.filter((h) => !h.archivedAt).length,
			rate: rated ? rate / rated : null,
		};
	}, [habits, stats]);

	const weekStart = addDays(today, -6);
	const journalWeek = useMemo(
		() => journal.filter((entry) => entry.date >= weekStart && entry.date <= today).length,
		[journal, weekStart, today],
	);
	const recentVotes = identities.reduce((sum, item) => sum + item.recentVotes, 0);

	const identitySummary = identities.length
		? [
				t.x(identities.length === 1 ? "you.identitiesOne" : "you.identitiesOther", {
					count: t.number(identities.length),
				}),
				recentVotes > 0 ? t.x("you.thisWeek", { count: t.number(recentVotes) }) : null,
			]
				.filter(Boolean)
				.join(" · ")
		: t.t("identity.subtitle");
	const journalSummary = journalWeek
		? t.x("you.journalWeek", { entries: t.tp("journal.results", journalWeek) })
		: journal.length
			? t.tp("journal.results", journal.length)
			: t.t("journal.subtitle");
	const insightsSummary =
		totals.rate === null
			? t.t("insights.subtitle")
			: t.x("you.insightsRate", { percent: t.percent(totals.rate) });
	const scorecardSummary = scorecard.length
		? t.x(scorecard.length === 1 ? "you.behaviorsOne" : "you.behaviorsOther", {
				count: t.number(scorecard.length),
			})
		: t.t("scorecard.subtitle");

	return (
		<Screen tab testID="you-screen">
			<ScreenTitle
				eyebrow={name ? t.x("you.greeting", { name }) : undefined}
				title={t.t("nav.you")}
				subtitle={t.x("you.subtitle")}
			/>

			<Card padding={0} style={[styles.stats, styles.block]}>
				<Stat
					value={t.number(totals.votes)}
					label={t.t("insights.totalVotes")}
					a11y={t.tp("common.votes", totals.votes)}
				/>
				<View style={styles.statDivider} />
				<Stat
					value={t.number(totals.best)}
					label={t.t("streak.current")}
					icon={<Flame size={15} color={colors.accent} fill={colors.accent} />}
				/>
				<View style={styles.statDivider} />
				<Stat value={t.number(totals.active)} label={t.t("insights.activeHabits")} />
			</Card>

			<SectionLabel>{t.x("you.explore")}</SectionLabel>
			<View style={[styles.grid, styles.block]}>
				<HubTile
					href="/identity"
					icon={Fingerprint}
					color={colors.accentText}
					bg={colors.accentSoft}
					title={t.t("nav.identity")}
					summary={identitySummary}
					testID="link-identity"
					corner={
						identities.length ? (
							<View style={styles.emojis} importantForAccessibility="no-hide-descendants">
								{identities.slice(0, 3).map(({ identity }, index) => (
									<View
										key={identity.id}
										style={[
											styles.emoji,
											{ backgroundColor: toneOf(identity.color).soft },
											index > 0 && styles.emojiOverlap,
										]}
									>
										<Text style={styles.emojiText} allowFontScaling={false}>
											{identity.emoji}
										</Text>
									</View>
								))}
							</View>
						) : null
					}
				/>
				<HubTile
					href="/journal"
					icon={NotebookPen}
					color={toneOf("violet").text}
					bg={toneOf("violet").soft}
					title={t.t("nav.journal")}
					summary={journalSummary}
					testID="link-journal"
				/>
				<HubTile
					href="/insights"
					icon={ChartColumn}
					color={toneOf("sky").text}
					bg={toneOf("sky").soft}
					title={t.t("nav.insights")}
					summary={insightsSummary}
					testID="link-insights"
				/>
				<HubTile
					href="/scorecard"
					icon={ClipboardList}
					color={toneOf("emerald").text}
					bg={toneOf("emerald").soft}
					title={t.t("nav.scorecard")}
					summary={scorecardSummary}
					testID="link-scorecard"
				/>
			</View>

			<SectionLabel>{t.t("nav.account")}</SectionLabel>
			<AccountRow style={styles.accountRow} />
			<ListGroup style={styles.block}>
				<ListRow
					icon={Settings}
					title={t.t("nav.settings")}
					subtitle={t.x("you.settingsHint")}
					chevron
					onPress={() => router.push("/settings")}
					testID="link-settings"
					right={
						sync.status === "signed-out" ? null : sync.status === "error" ? (
							<CloudAlert size={16} color={colors.danger} />
						) : (
							<Cloud size={16} color={colors.textSubtle} />
						)
					}
				/>
			</ListGroup>
			<Text variant="tiny" tone="subtle" align="center" style={styles.attribution}>
				{t.t("app.attribution")}
			</Text>
		</Screen>
	);
}

function Stat({
	value,
	label,
	icon,
	a11y,
}: {
	value: string;
	label: string;
	icon?: ReactNode;
	a11y?: string;
}) {
	const styles = useStyles();
	return (
		<View style={styles.stat} accessible accessibilityLabel={`${label}: ${a11y ?? value}`}>
			<View style={styles.statValue}>
				{icon}
				<Text variant="h2" tabular numberOfLines={1} adjustsFontSizeToFit>
					{value}
				</Text>
			</View>
			<Text variant="tiny" tone="muted" numberOfLines={2}>
				{label}
			</Text>
		</View>
	);
}

/** A first-class destination: icon, title and a live one-line summary. */
function HubTile({
	href,
	icon: Icon,
	color,
	bg,
	title,
	summary,
	corner,
	testID,
}: {
	href: Href;
	icon: LucideIcon;
	color: string;
	bg: string;
	title: string;
	summary: string;
	/** Replaces the chevron (e.g. the identities' emojis). */
	corner?: ReactNode;
	testID: string;
}) {
	const { colors } = useTheme();
	const styles = useStyles();
	return (
		<PressableScale
			onPress={() => router.push(href)}
			scaleTo={0.97}
			accessibilityRole="button"
			accessibilityLabel={`${title}, ${summary}`}
			style={styles.tile}
			testID={testID}
		>
			<View style={styles.tileTop}>
				<View style={[styles.tileIcon, { backgroundColor: bg }]}>
					<Icon size={20} color={color} strokeWidth={2} />
				</View>
				{corner ?? <ChevronRight size={18} color={colors.textSubtle} />}
			</View>
			<View style={styles.tileText}>
				<Text variant="h3" numberOfLines={1}>
					{title}
				</Text>
				<Text variant="small" tone="muted" numberOfLines={2}>
					{summary}
				</Text>
			</View>
		</PressableScale>
	);
}

const useStyles = makeStyles((t) => ({
	block: { marginBottom: 24 },
	stats: { flexDirection: "row", alignItems: "stretch" },
	stat: { flex: 1, gap: 2, paddingHorizontal: 16, paddingVertical: 14 },
	statValue: { flexDirection: "row", alignItems: "center", gap: 6 },
	statDivider: { width: 1, marginVertical: 14, backgroundColor: t.colors.border },
	grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
	tile: {
		flexGrow: 1,
		flexBasis: "40%",
		minHeight: 132,
		justifyContent: "space-between",
		gap: 14,
		padding: 14,
		borderRadius: t.radii.xl - 2,
		backgroundColor: t.colors.surface,
		borderWidth: 1,
		borderColor: t.colors.border,
		...t.cardShadow,
	},
	tileTop: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between" },
	tileIcon: {
		width: 40,
		height: 40,
		borderRadius: 13,
		alignItems: "center",
		justifyContent: "center",
	},
	tileText: { gap: 2 },
	emojis: { flexDirection: "row" },
	emoji: {
		width: 28,
		height: 28,
		borderRadius: 14,
		alignItems: "center",
		justifyContent: "center",
		borderWidth: 2,
		borderColor: t.colors.surface,
	},
	emojiOverlap: { marginLeft: -9 },
	emojiText: { fontSize: 13, lineHeight: 17 },
	accountRow: { marginBottom: 10 },
	attribution: { marginTop: 4, paddingHorizontal: 24 },
}));

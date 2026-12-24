import { haptics } from "@/lib/haptics";
import { makeStyles } from "@/lib/theme";
import { motion } from "@atomic/core/theme";
import { useEffect, useRef, useState } from "react";
import {
	type LayoutChangeEvent,
	Pressable,
	ScrollView,
	type StyleProp,
	View,
	type ViewStyle,
} from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { Text } from "./text";

export interface Segment<T extends string | number> {
	value: T;
	label: string;
}

export interface SegmentedControlProps<T extends string | number> {
	segments: readonly Segment<T>[];
	value: T;
	onChange: (value: T) => void;
	style?: StyleProp<ViewStyle>;
	size?: "sm" | "md";
	accessibilityLabel?: string;
}

interface Box {
	x: number;
	width: number;
}

// pen.dev: J4mnkq "Native/SegmentedControl"
/**
 * Segmented control with a springy sliding thumb. Segments share the free
 * space but never shrink below their label; when the labels don't fit (long
 * translations, large font scales) the row scrolls sideways instead of
 * leaking out of the track, and keeps the selected segment in view.
 */
export function SegmentedControl<T extends string | number>({
	segments,
	value,
	onChange,
	style,
	size = "md",
	accessibilityLabel,
}: SegmentedControlProps<T>) {
	const styles = useStyles();
	const [boxes, setBoxes] = useState<Record<number, Box>>({});
	const index = Math.max(
		0,
		segments.findIndex((s) => s.value === value),
	);
	const x = useSharedValue(0);
	const width = useSharedValue(0);
	const placed = useRef(false);
	const scroll = useRef<ScrollView>(null);
	const [trackWidth, setTrackWidth] = useState(0);
	const [contentWidth, setContentWidth] = useState(0);
	const overflows = trackWidth > 0 && contentWidth > trackWidth + 1;
	const box = boxes[index];

	// Keep the selected segment visible when the row scrolls.
	useEffect(() => {
		if (!box || !overflows) return;
		scroll.current?.scrollTo({ x: Math.max(0, box.x - 24), animated: placed.current });
	}, [box, overflows]);

	useEffect(() => {
		if (!box) return;
		if (!placed.current) {
			// First layout: jump into place instead of sliding in from the left.
			x.value = box.x;
			width.value = box.width;
			placed.current = true;
			return;
		}
		x.value = withSpring(box.x, motion.spring);
		width.value = withSpring(box.width, motion.spring);
	}, [box, x, width]);

	const thumbStyle = useAnimatedStyle(() => ({
		width: width.value,
		transform: [{ translateX: x.value }],
	}));

	const onSegmentLayout = (i: number) => (event: LayoutChangeEvent) => {
		const { x: left, width: w } = event.nativeEvent.layout;
		setBoxes((prev) => {
			const current = prev[i];
			if (current && current.x === left && current.width === w) return prev;
			return { ...prev, [i]: { x: left, width: w } };
		});
	};

	return (
		<View
			style={[styles.track, size === "sm" && styles.trackSm, style]}
			accessibilityRole="tablist"
			accessibilityLabel={accessibilityLabel}
			onLayout={(event) => setTrackWidth(event.nativeEvent.layout.width - TRACK_PADDING * 2)}
		>
			<ScrollView
				ref={scroll}
				horizontal
				scrollEnabled={overflows}
				// The parent Screen keeps taps while the keyboard is up; this scroller must too,
				// or the first tap after typing only dismisses the keyboard.
				keyboardShouldPersistTaps="handled"
				showsHorizontalScrollIndicator={false}
				onContentSizeChange={(width) => setContentWidth(width)}
				contentContainerStyle={styles.row}
				style={styles.scroller}
			>
				{box ? <Animated.View style={[styles.thumb, thumbStyle]} /> : null}
				{segments.map((segment, i) => {
					const selected = segment.value === value;
					return (
						<Pressable
							key={String(segment.value)}
							onLayout={onSegmentLayout(i)}
							style={styles.segment}
							onPress={() => {
								if (!selected) {
									haptics.selection();
									onChange(segment.value);
								}
							}}
							accessibilityRole="tab"
							accessibilityState={{ selected }}
							accessibilityLabel={segment.label}
						>
							<Text
								variant="small"
								weight={selected ? "semibold" : "medium"}
								tone={selected ? "default" : "muted"}
								numberOfLines={1}
							>
								{segment.label}
							</Text>
						</Pressable>
					);
				})}
			</ScrollView>
		</View>
	);
}

const TRACK_PADDING = 3;

const useStyles = makeStyles((t) => ({
	track: {
		flexDirection: "row",
		backgroundColor: t.colors.sunken,
		borderRadius: t.radii.md,
		padding: TRACK_PADDING,
		minHeight: 40,
		overflow: "hidden",
	},
	trackSm: { minHeight: 34 },
	scroller: { flexGrow: 1, borderRadius: t.radii.md - TRACK_PADDING },
	row: { flexGrow: 1, flexDirection: "row", alignItems: "stretch" },
	thumb: {
		position: "absolute",
		top: 0,
		bottom: 0,
		left: 0,
		borderRadius: t.radii.md - 3,
		backgroundColor: t.scheme === "dark" ? t.colors.borderStrong : t.colors.surface,
		...t.cardShadow,
	},
	segment: {
		flexGrow: 1,
		flexShrink: 0,
		flexBasis: "auto",
		alignItems: "center",
		justifyContent: "center",
		paddingHorizontal: 8,
		paddingVertical: 6,
	},
}));

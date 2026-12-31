import { useEffect, useState } from "react";
import { AccessibilityInfo } from "react-native";
import { useReducedMotion } from "react-native-reanimated";

/** Live "reduce motion" accessibility preference. */
export function useReduceMotion(): boolean {
	// Right from the first render: a `layout` prop removed while its animation waits to start loses the
	// new position, and the view stays on top of the next one.
	const [reduce, setReduce] = useState(useReducedMotion());
	useEffect(() => {
		let active = true;
		AccessibilityInfo.isReduceMotionEnabled()
			.then((value) => {
				if (active) setReduce(value);
			})
			.catch(() => {});
		const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduce);
		return () => {
			active = false;
			sub.remove();
		};
	}, []);
	return reduce;
}

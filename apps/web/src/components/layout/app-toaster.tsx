import { useT } from "@/lib/messages";
import { useColorScheme } from "@/lib/theme";
import { useIsMobile } from "@/lib/use-media-query";
import { type ColorScheme, palettes } from "@atomic/core/theme";
import type { CSSProperties } from "react";
import { Toaster } from "sonner";

/**
 * A toast is an inverted surface (ink in light mode, paper in dark). What is inside it,
 * custom icons included, reads the other scheme's colors to keep AA contrast.
 */
function invertedStyle(scheme: ColorScheme): CSSProperties {
	const inverse = palettes[scheme === "dark" ? "light" : "dark"];
	const vars: Record<`--${string}`, string> = {
		"--text": inverse.text,
		"--text-muted": inverse.textMuted,
		"--accent-text": inverse.accentText,
		"--accent-soft": inverse.accentSoft,
		"--ring": inverse.ring,
	};
	return { ...vars, background: palettes[scheme].text };
}

// pen.dev: rTWGs "UI/Toast"
/** Bottom-center on mobile (above the tab bar), bottom-right on desktop. */
export function AppToaster() {
	const scheme = useColorScheme();
	const mobile = useIsMobile();
	const { at } = useT();
	return (
		<Toaster
			theme={scheme}
			containerAriaLabel={at("toast.region")}
			position={mobile ? "bottom-center" : "bottom-right"}
			offset={mobile ? { bottom: 88 } : 24}
			mobileOffset={{ bottom: 88, left: 16, right: 16 }}
			duration={5000}
			gap={8}
			toastOptions={{
				style: invertedStyle(scheme),
				classNames: {
					toast:
						"!rounded-lg !border-0 !text-ink !shadow-pop !font-sans !text-small !gap-3 !py-3 !px-4",
					title: "!font-medium",
					description: "!text-ink-muted",
					actionButton:
						"!bg-transparent hover:!bg-accent-soft !text-accent-text !font-semibold !rounded-full !h-7 !px-3",
				},
			}}
		/>
	);
}

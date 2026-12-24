import { cn } from "@/lib/utils";
import type { ComponentProps, ReactNode } from "react";

// pen.dev: m8MUzZ "UI/Card"
export function Card({ className, ...props }: ComponentProps<"div">) {
	return (
		<div
			className={cn("rounded-xl border border-line bg-surface shadow-card", className)}
			{...props}
		/>
	);
}

interface CardHeaderProps {
	title: ReactNode;
	description?: ReactNode;
	action?: ReactNode;
	className?: string;
	icon?: ReactNode;
}

// pen.dev: IyKox "UI/CardHeader"
export function CardHeader({ title, description, action, className, icon }: CardHeaderProps) {
	return (
		<div className={cn("flex items-start justify-between gap-4 px-5 pt-5", className)}>
			<div className="flex min-w-0 items-start gap-3">
				{icon}
				<div className="min-w-0">
					<h2 className="font-semibold text-h3 text-ink">{title}</h2>
					{description ? <p className="mt-0.5 text-ink-muted text-small">{description}</p> : null}
				</div>
			</div>
			{action ? <div className="shrink-0">{action}</div> : null}
		</div>
	);
}

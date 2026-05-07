import { PropsWithChildren, CSSProperties } from "react";
import clsx from "clsx";

export function Card({ className, children, style }: PropsWithChildren<{ className?: string; style?: CSSProperties }>) {
  return <div className={clsx("neon-glass relative p-6 transition-all duration-300 rounded-2xl", className)} style={style}>{children}</div>;
}

export function CardHeader({ className, children }: PropsWithChildren<{ className?: string }>) {
  return <div className={clsx("mb-4", className)}>{children}</div>;
}

export function CardTitle({ className, children }: PropsWithChildren<{ className?: string }>) {
  return <div className={clsx("text-sm font-semibold tracking-wide text-white/65", className)}>{children}</div>;
}

export function CardContent({ className, children }: PropsWithChildren<{ className?: string }>) {
  return <div className={clsx("", className)}>{children}</div>;
}



"use client";
import { ButtonHTMLAttributes, forwardRef } from "react";
import clsx from "clsx";

type Variant = "primary" | "secondary" | "ghost" | "outline";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant = "primary", loading = false, children, disabled, ...rest },
  ref
) {
  const base =
    "inline-flex items-center justify-center rounded-xl text-sm font-semibold tracking-[0.01em] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/30 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 disabled:opacity-50 disabled:pointer-events-none";
  const variants: Record<Variant, string> = {
    primary:
      "text-white bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500 shadow-lg shadow-blue-500/25 hover:from-cyan-400 hover:via-blue-500 hover:to-indigo-400 hover:shadow-blue-500/35 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]",
    secondary:
      "bg-white/[0.05] border border-white/[0.09] text-white/85 backdrop-blur-md hover:bg-white/[0.09] hover:text-white hover:border-cyan-300/25 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]",
    ghost:
      "text-white/65 hover:text-white hover:bg-white/[0.06] active:scale-[0.98]",
    outline:
      "border border-white/[0.12] text-white/85 bg-transparent hover:bg-white/[0.05] hover:text-white hover:border-cyan-300/30 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]",
  };
  return (
    <button
      ref={ref}
      className={clsx(base, variants[variant], "px-3.5 py-2", className)}
      disabled={disabled || loading}
      {...rest}
    >
      {children}
    </button>
  );
});

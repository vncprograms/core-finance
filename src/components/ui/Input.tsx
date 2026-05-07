import { InputHTMLAttributes, forwardRef } from "react";
import clsx from "clsx";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, ...rest },
  ref
) {
  return (
    <input
      ref={ref}
      className={clsx(
        "w-full rounded-xl bg-zinc-900/70 border border-white/10 px-4 py-3 text-white text-base font-medium tracking-[0.01em] outline-none",
        "focus:ring-2 focus:ring-cyan-400/25 focus:border-cyan-300/40 focus:bg-zinc-900/90",
        "transition-all duration-200 placeholder:text-zinc-500",
        className
      )}
      {...rest}
    />
  );
});



"use client";
import { forwardRef } from "react";
import clsx from "clsx";

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const Toggle = forwardRef<HTMLButtonElement, ToggleProps>(
  ({ checked, onChange, disabled = false, size = 'md', className }, ref) => {
    const sizeClasses = {
      sm: 'w-8 h-4',
      md: 'w-12 h-6',
      lg: 'w-16 h-8',
    };

    const thumbSizeClasses = {
      sm: 'w-3 h-3',
      md: 'w-5 h-5',
      lg: 'w-7 h-7',
    };

    return (
      <button
        ref={ref}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={clsx(
          'relative inline-flex items-center rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:ring-offset-2 focus:ring-offset-transparent',
          sizeClasses[size],
          checked
            ? 'bg-gradient-to-r from-blue-500 to-blue-600'
            : 'bg-gray-600',
          disabled && 'opacity-50 cursor-not-allowed',
          className
        )}
      >
        <span
          className={clsx(
            'inline-block rounded-full bg-white shadow-lg transform transition-transform duration-300',
            thumbSizeClasses[size],
            checked ? 'translate-x-6' : 'translate-x-1'
          )}
        />
      </button>
    );
  }
);

Toggle.displayName = 'Toggle';

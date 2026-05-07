"use client";
import { forwardRef, useState, useEffect, useRef } from "react";
import clsx from "clsx";
import { ChevronDown } from "lucide-react";

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export const Select = forwardRef<HTMLDivElement, SelectProps>(
  ({ value, onChange, options, placeholder = "Select...", disabled = false, className }, ref) => {
    const [isOpen, setIsOpen] = useState(false);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const selectedOption = options.find(option => option.value === value);

    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (isOpen && buttonRef.current && !buttonRef.current.contains(event.target as Node) && 
            dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
          setIsOpen(false);
        }
      };

      if (isOpen) {
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
      }
    }, [isOpen]);

    useEffect(() => {
      const handleScroll = () => {
        if (isOpen) {
          setIsOpen(false);
        }
      };

      if (isOpen) {
        window.addEventListener('scroll', handleScroll, true);
        return () => window.removeEventListener('scroll', handleScroll, true);
      }
    }, [isOpen]);

    return (
      <div ref={ref} className={clsx("relative", className)}>
        <button
          ref={buttonRef}
          type="button"
          disabled={disabled}
          onClick={() => setIsOpen(!isOpen)}
          className={clsx(
            "custom-select w-full px-4 py-3 text-left bg-zinc-900/75 border border-white/10 rounded-xl text-white",
            "hover:border-cyan-300/35 focus:border-cyan-300/35 focus:ring-2 focus:ring-cyan-400/20 focus:outline-none",
            "transition-all duration-200 flex items-center justify-between",
            "text-base font-medium",
            disabled && "opacity-50 cursor-not-allowed"
          )}
        >
          <span className={clsx(
            "text-base font-medium tracking-[0.01em]",
            selectedOption ? "text-white" : "text-zinc-500"
          )}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          <ChevronDown 
            className={clsx(
              "w-5 h-5 text-cyan-300/80 transition-transform duration-200",
              isOpen && "rotate-180"
            )}
          />
        </button>

        {isOpen && (
          <div 
            ref={dropdownRef}
            className="absolute z-[9999] bg-zinc-900/95 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl max-h-[220px] overflow-y-auto w-full mt-1.5"
          >
            <div className="p-1">
              {options.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    onChange(option.value);
                    setIsOpen(false);
                  }}
                  className={clsx(
                    "w-full px-4 py-2.5 text-left text-white hover:bg-cyan-500/12 transition-all duration-200 text-sm font-medium rounded-lg mb-1",
                    value === option.value && "bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border border-cyan-300/35"
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }
);

Select.displayName = 'Select';

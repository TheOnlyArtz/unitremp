import * as React from "react";

export interface CheckboxProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  id?: string;
  className?: string;
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ checked, onCheckedChange, id, className = "", ...props }, ref) => {
    return (
      <label
        htmlFor={id}
        className={`inline-flex items-center cursor-pointer select-none ${className}`}
      >
        <span
          className={`relative flex items-center justify-center w-5 h-5 rounded border border-slate-300 bg-white transition-colors
            ${checked ? "bg-blue-600 border-blue-600" : ""}
            focus-within:ring-2 focus-within:ring-blue-400`}
        >
          <input
            type="checkbox"
            id={id}
            ref={ref}
            checked={checked}
            onChange={(e) => onCheckedChange?.(e.target.checked)}
            className="absolute w-full h-full opacity-0 cursor-pointer"
            {...props}
          />
          {checked && (
            <svg
              className="w-4 h-4 text-blue-600 fill-blue-600 pointer-events-none"
              viewBox="0 0 20 20"
              fill="currentColor"
              stroke="white"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect
                x="0"
                y="0"
                width="20"
                height="20"
                rx="4"
                fill="currentColor"
              />
              <polyline points="5 11 9 15 15 7" />
            </svg>
          )}
        </span>
      </label>
    );
  },
);

Checkbox.displayName = "Checkbox";

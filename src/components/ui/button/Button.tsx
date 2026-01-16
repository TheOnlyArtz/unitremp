import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline" | "ghost" | "destructive";
  size?: "default" | "sm" | "lg";
}

const variantClasses: Record<string, string> = {
  default:
    "bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800 focus:ring-2 focus:ring-blue-400",
  outline:
    "border border-blue-600 text-blue-600 bg-white hover:bg-blue-50 active:bg-blue-100",
  ghost:
    "bg-transparent text-blue-600 hover:bg-blue-50 active:bg-blue-100",
  destructive:
    "bg-red-600 text-white hover:bg-red-700 active:bg-red-800",
};

const sizeClasses: Record<string, string> = {
  default: "h-11 px-4 text-base",
  sm: "h-9 px-3 text-sm",
  lg: "h-14 px-6 text-lg",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "default",
      size = "default",
      type = "button",
      ...props
    },
    ref
  ) => (
    <button
      type={type}
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center rounded-lg font-medium transition active:scale-95 focus:outline-none focus:ring-2 focus:ring-offset-2 min-h-[44px] disabled:opacity-50 disabled:pointer-events-none",
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      {...props}
    />
  )
);

Button.displayName = "Button";

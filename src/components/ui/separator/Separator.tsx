import * as React from "react";

export interface SeparatorProps extends React.HTMLAttributes<HTMLDivElement> {
  orientation?: "horizontal" | "vertical";
  decorative?: boolean;
}

export const Separator = React.forwardRef<HTMLDivElement, SeparatorProps>(
  ({ orientation = "horizontal", decorative = true, className, ...props }, ref) => (
    <div
      ref={ref}
      role={decorative ? "presentation" : "separator"}
      aria-orientation={orientation}
      className={
        orientation === "vertical"
          ? `w-px h-full bg-slate-200 ${className ?? ""}`
          : `h-px w-full bg-slate-200 ${className ?? ""}`
      }
      {...props}
    />
  )
);

Separator.displayName = "Separator";

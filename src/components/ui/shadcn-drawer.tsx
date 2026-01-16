import * as React from "react";
import * as DrawerPrimitive from "@radix-ui/react-dialog";
import { cn } from "@/lib/utils";

export const Drawer = DrawerPrimitive.Root;

export const DrawerTrigger = DrawerPrimitive.Trigger;

export const DrawerContent = React.forwardRef<
  React.ElementRef<typeof DrawerPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Content> & {
    side?: "left" | "right" | "bottom";
    className?: string;
  }
>(({ side = "left", className, children, ...props }, ref) => {
  let sideClasses = "";
  switch (side) {
    case "left":
      sideClasses =
        "fixed top-0 left-0 h-full w-72 transition-transform data-[state=open]:translate-x-0 data-[state=closed]:-translate-x-full";
      break;
    case "right":
      sideClasses =
        "fixed top-0 right-0 h-full w-72 transition-transform data-[state=open]:translate-x-0 data-[state=closed]:translate-x-full";
      break;
    case "bottom":
      sideClasses =
        "fixed bottom-0 left-0 w-full max-h-[90vh] transition-transform data-[state=open]:translate-y-0 data-[state=closed]:translate-y-full";
      break;
    default:
      sideClasses =
        "fixed top-0 left-0 h-full w-72 transition-transform data-[state=open]:translate-x-0 data-[state=closed]:-translate-x-full";
  }

  return (
    <DrawerPrimitive.Portal>
      <DrawerPrimitive.Overlay className="fixed inset-0 z-40 bg-black/40 data-[state=open]:animate-in data-[state=closed]:animate-out" />
      <DrawerPrimitive.Content
        ref={ref}
        className={cn(
          "z-50 bg-white shadow-xl focus:outline-none",
          sideClasses,
          className,
        )}
        {...props}
      >
        {children}
      </DrawerPrimitive.Content>
    </DrawerPrimitive.Portal>
  );
});
DrawerContent.displayName = "DrawerContent";

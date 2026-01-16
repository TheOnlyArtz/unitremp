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
        "fixed top-0 left-0 h-full w-72 transition-transform duration-300 ease-in-out data-[state=open]:translate-x-0 data-[state=closed]:-translate-x-full";
      break;
    case "right":
      sideClasses =
        "fixed top-0 right-0 h-full w-72 transition-transform duration-300 ease-in-out data-[state=open]:translate-x-0 data-[state=closed]:translate-x-full";
      break;
    case "bottom":
      sideClasses =
        "fixed bottom-0 left-0 w-full max-h-[90vh] transition-transform duration-300 ease-in-out data-[state=open]:translate-y-0 data-[state=closed]:translate-y-full";
      break;
    default:
      sideClasses =
        "fixed top-0 left-0 h-full w-72 transition-transform duration-300 ease-in-out data-[state=open]:translate-x-0 data-[state=closed]:-translate-x-full";
  }

  return (
    <DrawerPrimitive.Portal>
      <DrawerPrimitive.Overlay
        forceMount
        className="fixed inset-0 z-40 bg-black/40 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0 data-[state=open]:duration-200 data-[state=closed]:duration-150 data-[state=open]:ease-out data-[state=closed]:ease-in"
      />
      <DrawerPrimitive.Content
        forceMount
        ref={ref}
        className={cn(
          "z-50 bg-white shadow-xl focus:outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0 data-[state=open]:duration-300 data-[state=closed]:duration-200 data-[state=open]:ease-out data-[state=closed]:ease-in",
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

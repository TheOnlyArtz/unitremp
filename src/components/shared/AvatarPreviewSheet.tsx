import React from "react";
import { Drawer } from "vaul";
import { X } from "lucide-react";
import {
  Avatar,
  AvatarImage,
} from "@/components/ui/avatar/Avatar";
import { Button } from "@/components/ui/button";

type AvatarPreviewSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  imageUrl?: string | null;
  name?: string;
  trigger?: React.ReactNode;
};

export function AvatarPreviewSheet({
  open,
  onOpenChange,
  imageUrl,
  name,
  trigger,
}: AvatarPreviewSheetProps) {
  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange} direction="bottom">
      {trigger ? <Drawer.Trigger asChild>{trigger}</Drawer.Trigger> : null}
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm" />
        <Drawer.Content className="fixed inset-x-0 bottom-0 z-50 mt-12 max-h-[90vh] rounded-t-[2rem] bg-white shadow-[0_-10px_40px_rgba(0,0,0,0.2)]">
          <div className="flex flex-col items-center p-6 pt-4 gap-4">
            <div className="h-1.5 w-12 rounded-full bg-slate-200" />
            <div className="flex flex-col items-center gap-4 w-full">
              <div className="p-1.5 rounded-full bg-gradient-to-tr from-blue-600 via-blue-400 to-emerald-400 shadow-lg">
                <Avatar className="h-32 w-32 border-4 border-white shadow-xl">
                  <AvatarImage
                    src={imageUrl ?? undefined}
                    alt={name ?? "Profile avatar"}
                    className="object-cover"
                  />
                </Avatar>
              </div>
              {name ? (
                <p
                  className="text-lg font-semibold text-slate-900 text-center px-3"
                  dir="rtl"
                >
                  {name}
                </p>
              ) : null}
              <p className="text-sm text-slate-500 text-center max-w-xs" dir="rtl">
                הקש/י מחוץ לתמונה כדי לסגור, או השתמש/י בכפתור למטה.
              </p>
            </div>
            <Button
              variant="outline"
              className="w-full max-w-md h-12 rounded-2xl text-slate-700 border-slate-200 hover:bg-slate-50 active:scale-[0.99] transition"
              onClick={() => onOpenChange(false)}
            >
              <span className="inline-flex items-center gap-2">
                <X className="h-5 w-5" />
                סגור תצוגה
              </span>
            </Button>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

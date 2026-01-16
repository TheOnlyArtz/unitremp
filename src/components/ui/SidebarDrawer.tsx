import * as React from "react";
import {
  Drawer,
  DrawerContent,
  DrawerTrigger,
} from "@/components/ui/shadcn-drawer";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/ui/checkbox/Checkbox";
import { usePinkMode } from "@/features/pink-mode/PinkModeContext";
import { useQuery } from "@tanstack/react-query";
import {
  Menu,
  LogOut,
  Map,
  AlertTriangle,
  Settings,
  Heart,
} from "lucide-react";
import CarLogo from "@/components/shared/CarLogo";
import { supabase } from "@/lib/supabase";
import { Link, useLocation } from "react-router";

export function SidebarDrawer({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  const [open, setOpen] = React.useState(false);

  const location = useLocation();
  const isHome = location.pathname === "/" || location.pathname === "/trip-map";

  const { data: user } = useQuery({
    queryKey: ["sidebar-user-data"],
    queryFn: async () => {
      const { data } = await supabase.auth.getUser();
      const userData = data?.user;
      if (!userData) return null;

      // Fetch profile from profiles table using user id
      const { data: profile, error } = await supabase
        .from("profiles")
        .select("first_name, last_name, avatar_url, is_driver, gender")
        .eq("id", userData.id)
        .single();

      let fullName =
        profile?.first_name && profile?.last_name
          ? `${profile.first_name} ${profile.last_name}`
          : userData.user_metadata?.full_name ||
            userData.user_metadata?.name ||
            userData.email?.split("@")[0] ||
            "משתמש ללא שם";

      let avatarUrl =
        profile?.avatar_url ||
        userData.user_metadata?.avatar_url ||
        `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=0052FF&color=fff`;

      let isDriver = !!profile?.is_driver;

      let hasMixedTrip = false;
      if (isDriver) {
        const { count } = await supabase
          .from("trips")
          .select("id", { count: "exact", head: true })
          .eq("driver_id", userData.id)
          .eq("status", "active")
          .eq("is_women_only", false);
        hasMixedTrip = Boolean(count && count > 0);
      }

      if (!hasMixedTrip) {
        const { data } = await supabase
          .from("bookings")
          .select("id, trips!inner(status, is_women_only)")
          .eq("passenger_id", userData.id)
          .eq("status", "confirmed")
          .eq("trips.status", "active")
          .eq("trips.is_women_only", false)
          .limit(1);

        if (data && data.length > 0) {
          hasMixedTrip = true;
        }
      }

      return {
        avatarUrl,
        fullName,
        email: userData.email || "",
        isDriver,
        gender: profile?.gender || "male",
        hasMixedTrip,
      };
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  // Sign out handler
  const handleSignOut = async () => {
    await supabase.auth.signOut();
    window.location.reload();
  };

  // Sidebar navigation for Trip map
  function SidebarNav() {
    const isHomeSelected = location.pathname === "/home";
    const isSettingsSelected = location.pathname === "/settings";
    return (
      <nav className="flex flex-col gap-2 mt-2 items-start w-full">
        <Link
          to="/home"
          className={cn(
            "flex items-center gap-3 rounded-lg px-4 py-3 min-h-[44px] font-medium transition active:scale-95 justify-start w-full",
            isHomeSelected
              ? "bg-blue-50 text-blue-700 font-bold"
              : "bg-slate-50 text-slate-900 hover:bg-blue-50",
          )}
          aria-current={isHomeSelected ? "page" : undefined}
        >
          <Map
            className={cn(
              "w-5 h-5",
              isHomeSelected ? "text-blue-700 font-bold" : "text-slate-700",
            )}
          />
          <span className={isHomeSelected ? "font-bold" : undefined}>
            מפת נסיעות
          </span>
        </Link>
        <Link
          to="/settings"
          className={cn(
            "flex items-center gap-3 rounded-lg px-4 py-3 min-h-[44px] font-medium transition active:scale-95 justify-start w-full",
            isSettingsSelected
              ? "bg-blue-50 text-blue-700 font-bold"
              : "bg-slate-50 text-slate-900 hover:bg-blue-50",
          )}
          aria-current={isSettingsSelected ? "page" : undefined}
        >
          <Settings
            className={cn(
              "w-5 h-5",
              isSettingsSelected ? "text-blue-700 font-bold" : "text-slate-700",
            )}
          />
          <span className={isSettingsSelected ? "font-bold" : undefined}>
            הגדרות
          </span>
        </Link>
      </nav>
    );
  }

  // Responsive: sidebar always open on lg+, drawer on mobile
  return (
    <>
      <div className="lg:hidden">
        <Drawer open={open} onOpenChange={setOpen}>
          <DrawerTrigger asChild>
            <button
              aria-label="פתח תפריט צד"
              className="fixed top-4 right-4 z-30 inline-flex items-center justify-center rounded-full bg-blue-600 p-3 text-white shadow-lg transition active:scale-95"
            >
              <Menu className="w-6 h-6" />
            </button>
          </DrawerTrigger>
          <DrawerContent
            side="right"
            className={cn(
              "fixed top-0 right-0 h-full w-72 bg-white shadow-xl flex flex-col justify-between z-40",
              className,
            )}
          >
            <div className="flex flex-col items-center px-6 pt-8 pb-4 overflow-y-auto">
              {/* App Logo and Name */}
              <div className="w-full flex flex-col items-center mb-4">
                <div className="flex flex-col items-center gap-2">
                  {/* Logo */}
                  <div className="flex justify-center">
                    <CarLogo className="mx-auto" />
                  </div>
                  {/* App Name */}
                  <span className="text-lg font-bold text-blue-600 tracking-tight">
                    יוניטרמפ
                  </span>
                </div>
                <div className="w-full border-b border-blue-100 mt-4 mb-2" />
              </div>
              <SidebarNav />
              {children}
            </div>
            <UserInfo user={user ?? null} onSignOut={handleSignOut} />
          </DrawerContent>
        </Drawer>
      </div>

      {/* Static sidebar for desktop */}
      <aside
        className={cn(
          "hidden lg:flex flex-col justify-between h-screen w-72 fixed top-0 right-0 bg-white shadow-xl z-40",
          className,
        )}
      >
        <div className="flex flex-col items-center px-6 pt-8 pb-4 overflow-y-auto">
          {/* App Logo and Name */}
          <div className="w-full flex flex-col items-center mb-4">
            <div className="flex flex-col items-center gap-2">
              {/* Logo */}
              <div className="flex justify-center">
                <CarLogo className="mx-auto" />
              </div>
              {/* App Name */}
              <span className="text-lg font-bold text-blue-600 tracking-tight">
                יוניטרמפ
              </span>
            </div>
            <div className="w-full border-b border-blue-100 mt-4 mb-2" />
          </div>
          <SidebarNav />
          {children}
        </div>
        <UserInfo user={user ?? null} onSignOut={handleSignOut} />
      </aside>
    </>
  );
}

function UserInfo({
  user,
  onSignOut,
}: {
  user: {
    avatarUrl: string;
    fullName: string;
    email: string;
    isDriver: boolean;
    gender: string;
    hasMixedTrip: boolean;
  } | null;
  onSignOut: () => void;
}) {
  if (!user) {
    return (
      <div className="w-full px-6 py-6 border-t border-slate-100 flex flex-col items-center gap-2">
        <div className="w-12 h-12 rounded-full bg-slate-200 animate-pulse" />
        <div className="h-5 w-24 rounded bg-slate-200 animate-pulse" />
        <div className="h-4 w-32 rounded bg-slate-100 animate-pulse" />
      </div>
    );
  }
  return (
    <div className="w-full px-6 py-6 border-t border-slate-100 flex flex-col items-center gap-2">
      <div className="flex items-center gap-3 w-full">
        <img
          src={user.avatarUrl}
          alt={user.fullName}
          className="w-8 h-8 rounded-full border-2 border-blue-600 object-cover shrink-0"
        />
        <div className="flex-1 flex items-center justify-between text-sm font-semibold text-slate-900">
          <span className="truncate">{user.fullName}</span>
          <div className="flex items-center gap-1 shrink-0">
            {user.isDriver && (
              <CarLogo
                className="w-4 h-4 text-green-500"
                title="נהג"
                aria-label="נהג"
              />
            )}
            {!user.avatarUrl || user.avatarUrl.includes("ui-avatars.com") ? (
              <AlertTriangle
                className="w-4 h-4 text-yellow-400"
                title="לא הוגדר תמונת פרופיל"
                aria-label="אזהרה: אין תמונת פרופיל"
              />
            ) : null}
          </div>
        </div>
      </div>
      <div className="text-xs text-slate-500 w-full text-right">
        {user.email}
      </div>

      {user.gender === "female" && (
        <div
          className={cn(
            "w-full flex items-center justify-between mt-2 p-2 rounded-lg border",
            user.hasMixedTrip
              ? "bg-slate-50 border-slate-200 opacity-50 cursor-not-allowed"
              : "bg-pink-50 border-pink-100",
          )}
          title={
            user.hasMixedTrip
              ? "לא ניתן להפעיל מצב ורוד כאשר קיימת נסיעה מעורבת פעילה"
              : undefined
          }
        >
          <div className="flex items-center gap-2">
            <Heart
              className={cn(
                "w-4 h-4",
                user.hasMixedTrip
                  ? "text-slate-400 fill-slate-400"
                  : "text-pink-500 fill-pink-500",
              )}
            />
            <span
              className={cn(
                "text-sm font-medium",
                user.hasMixedTrip ? "text-slate-500" : "text-pink-700",
              )}
            >
              מצב ורוד
            </span>
          </div>
          <PinkModeToggle disabled={user.hasMixedTrip} />
        </div>
      )}

      <button
        onClick={onSignOut}
        className="mt-3 w-full flex items-center justify-center gap-2 rounded-lg bg-blue-600 text-white py-2 text-sm font-medium transition active:scale-95 cursor-pointer"
      >
        <LogOut className="w-4 h-4" />
        התנתקות
      </button>
    </div>
  );
}

function PinkModeToggle({ disabled }: { disabled?: boolean }) {
  const { isPinkMode, togglePinkMode } = usePinkMode();

  // Force disable if disabled prop is true
  React.useEffect(() => {
    if (disabled && isPinkMode) {
      togglePinkMode();
    }
  }, [disabled, isPinkMode, togglePinkMode]);

  return (
    <Checkbox
      checked={isPinkMode}
      onCheckedChange={() => !disabled && togglePinkMode()}
      disabled={disabled}
      id="pink-mode-toggle"
    />
  );
}

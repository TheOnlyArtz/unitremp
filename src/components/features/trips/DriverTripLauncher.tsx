import { useEffect, useMemo, useState } from "react";
import { Drawer } from "vaul";
import { CarFront, MapPinned, Route, ShieldCheck, Timer } from "lucide-react";

import TripPublishForm from "./TripPublishForm";
import { type TripRouteSnapshot, TripStatCard } from "./TripPublishFormParts";

type DriverTripLauncherProps = {
  isDriver: boolean;
  hasActiveTrip: boolean;
  routeSnapshot?: TripRouteSnapshot;
  onTripCreated?: (tripId?: string) => void;
  onShowActiveTrip?: () => void;
};

export function DriverTripLauncher({
  isDriver,
  hasActiveTrip,
  routeSnapshot,
  onTripCreated,
  onShowActiveTrip,
}: DriverTripLauncherProps) {
  const [open, setOpen] = useState(false);
  const [liveSnapshot, setLiveSnapshot] = useState(routeSnapshot);

  useEffect(() => {
    setLiveSnapshot(routeSnapshot);
  }, [routeSnapshot]);

  const tripStats = useMemo(() => {
    const originLabel = liveSnapshot?.origin?.label?.trim() || "מוצא טרם נבחר";
    const destinationLabel =
      liveSnapshot?.destination?.label?.trim() || "יעד טרם נבחר";
    const seatsValue =
      liveSnapshot?.seats != null ? `${liveSnapshot.seats}` : "לא הוגדר";

    const stats = [
      {
        title: "נקודת מוצא",
        value: originLabel,
        icon: <MapPinned className="h-4 w-4" />,
      },
      {
        title: "יעד",
        value: destinationLabel,
        icon: <Route className="h-4 w-4" />,
      },
      {
        title: "מקומות",
        value: seatsValue,
        icon: <ShieldCheck className="h-4 w-4" />,
      },
    ];

    if (liveSnapshot?.durationText) {
      stats.push({
        title: "משך משוער",
        value: liveSnapshot.durationText,
        icon: <Timer className="h-4 w-4" />,
      });
    }

    if (liveSnapshot?.distanceText) {
      stats.push({
        title: "מרחק",
        value: liveSnapshot.distanceText,
        icon: <Route className="h-4 w-4" />,
      });
    }

    return stats;
  }, [liveSnapshot]);

  if (hasActiveTrip) {
    return (
      <button
        type="button"
        onClick={onShowActiveTrip}
        className="pointer-events-auto fixed bottom-6 left-1/2 z-30 flex -translate-x-1/2 items-center justify-center gap-2 rounded-full bg-blue-600 px-8 py-3 text-base font-semibold text-white shadow-xl shadow-blue-600/40 transition active:scale-95"
      >
        <CarFront className="h-5 w-5" />
        פרטי נסיעה
      </button>
    );
  }

  if (!isDriver) {
    return null;
  }

  return (
    <Drawer.Root open={open} onOpenChange={setOpen} direction="bottom">
      <Drawer.Trigger asChild>
        <button
          type="button"
          className="pointer-events-auto fixed bottom-6 left-1/2 z-30 flex -translate-x-1/2 items-center justify-center gap-2 rounded-full bg-emerald-500 px-8 py-3 text-base font-semibold text-white shadow-xl shadow-emerald-500/40 transition active:scale-95"
        >
          <CarFront className="h-5 w-5" />
          פרסום נסיעה חדשה
        </button>
      </Drawer.Trigger>

      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" />
        <Drawer.Content className="fixed inset-x-0 bottom-0 z-50 max-h-[92vh] overflow-hidden rounded-t-3xl bg-white px-5 pb-10 pt-4 shadow-2xl">
          <div className="max-h-[92vh] overflow-y-auto overscroll-contain px-1 pb-2">
            <div className="mx-auto mb-4 h-1 w-14 rounded-full bg-slate-200" />
            <header className="flex flex-col items-center text-center text-slate-900">
              <p className="text-xs font-semibold text-blue-500">
                יוניטרמפ • נהגים
              </p>
              <h2 className="mt-1 text-2xl font-bold">
                הוספת נסיעה לרשימת הטרמפים
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                צרפו את כל הפרטים החשובים כך שהסטודנטים ידעו בדיוק מאיפה, מתי
                וכמה.
              </p>
            </header>

            {tripStats && (
              <div className="mt-5 grid grid-cols-1 gap-3 rounded-3xl bg-slate-50/70 p-3 sm:grid-cols-3">
                {tripStats.map((stat) => (
                  <TripStatCard key={stat.title} {...stat} />
                ))}
              </div>
            )}

            <div className="mt-6 rounded-3xl bg-white/80 p-3 shadow-inner">
              <TripPublishForm
                snapshot={liveSnapshot ?? routeSnapshot}
                onSnapshotChange={setLiveSnapshot}
                onSuccess={(tripId) => {
                  setOpen(false);
                  onTripCreated?.(tripId);
                }}
              />
            </div>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

export default DriverTripLauncher;

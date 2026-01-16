import { useMemo } from "react";
import { Drawer } from "vaul";
import { MapPin, Route, Clock, UserRound, Shield } from "lucide-react";

import type { TripWithDriver } from "./useAvailableTrips";
import {
  isPointWithinDistanceOfPath,
  routePathFromEncodedOrWkt,
  trimPathFromFraction,
  type LatLng,
} from "@/lib/geo";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

type RelevantTripsDrawerProps = {
  isOpen: boolean;
  onClose: () => void;
  trips: TripWithDriver[];
  userDirections?: google.maps.DirectionsResult | null;
  onSelectTrip: (trip: TripWithDriver) => void;
  title?: string;
  subtitle?: string;
};

const MAX_DISTANCE_METERS = 5000;
const PATH_TRIM_FRACTION_FROM_START = 0.3;

function directionsToPath(
  directions?: google.maps.DirectionsResult | null,
): LatLng[] {
  if (!directions?.routes?.[0]?.overview_path) return [];
  return directions.routes[0].overview_path.map((p) => ({
    lat: p.lat(),
    lng: p.lng(),
  }));
}

function tripToPath(trip: TripWithDriver): LatLng[] {
  const decoded = routePathFromEncodedOrWkt({
    encodedPolyline: trip.routePolyline ?? undefined,
    wktLinestring: trip.routePolyline ?? undefined,
  });
  if (decoded.length) return decoded;
  if (trip.origin && trip.destination) {
    return [trip.origin, trip.destination];
  }
  return trip.origin ? [trip.origin] : [];
}

export function RelevantTripsDrawer({
  isOpen,
  onClose,
  trips,
  userDirections,
  onSelectTrip,
  title = "נסיעות רלוונטיות עבורך",
  subtitle = "מצאנו נסיעות שהמסלול שלהן קרוב לנתיב שבחרת",
}: RelevantTripsDrawerProps) {
  const userPath = useMemo(() => {
    const raw = directionsToPath(userDirections);
    return trimPathFromFraction(raw, PATH_TRIM_FRACTION_FROM_START);
  }, [userDirections]);

  const relevantTrips = useMemo(() => {
    if (!userPath.length) return [];
    const userStart = userPath[0];
    const userEnd = userPath[userPath.length - 1];

    return trips.filter((trip) => {
      const tripPath = trimPathFromFraction(
        tripToPath(trip),
        PATH_TRIM_FRACTION_FROM_START,
      );
      if (!tripPath.length) return false;

      const originNearUserPath = isPointWithinDistanceOfPath(
        trip.origin,
        userPath,
        MAX_DISTANCE_METERS,
      );
      const destinationNearUserPath =
        trip.destination &&
        isPointWithinDistanceOfPath(
          trip.destination,
          userPath,
          MAX_DISTANCE_METERS,
        );

      const startNearTripPath = userStart
        ? isPointWithinDistanceOfPath(userStart, tripPath, MAX_DISTANCE_METERS)
        : false;
      const endNearTripPath = userEnd
        ? isPointWithinDistanceOfPath(userEnd, tripPath, MAX_DISTANCE_METERS)
        : false;

      const anySegmentNear = userPath.some((p) =>
        isPointWithinDistanceOfPath(p, tripPath, MAX_DISTANCE_METERS),
      );

      return (
        (startNearTripPath && endNearTripPath) ||
        originNearUserPath ||
        destinationNearUserPath ||
        anySegmentNear
      );
    });
  }, [trips, userPath]);

  return (
    <Drawer.Root
      open={isOpen}
      onOpenChange={(open) => (open ? null : onClose())}
      direction="bottom"
    >
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" />
        <Drawer.Content
          dir="rtl"
          className="fixed inset-x-0 bottom-0 z-50 max-h-[90vh] rounded-t-3xl bg-white px-5 pb-6 pt-4 shadow-2xl"
        >
          <div className="mx-auto mb-3 h-1 w-14 rounded-full bg-slate-200" />
          <header className="text-right">
            <p className="text-xs font-semibold text-blue-500">{subtitle}</p>
            <h2 className="text-xl font-bold text-slate-900">{title}</h2>
          </header>

          {userPath.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              הזינו מוצא ויעד על המפה כדי לראות נסיעות קרובות למסלול שלכם.
            </p>
          ) : relevantTrips.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              לא נמצאו נסיעות בטווח 5 ק&quot;מ מהמסלול שבחרתם.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {relevantTrips.map((trip) => (
                <li key={trip.id}>
                  <button
                    type="button"
                    onClick={() => onSelectTrip(trip)}
                    className={cn(
                      "w-full rounded-2xl border border-slate-100 bg-white px-4 py-3 text-right shadow-sm transition",
                      "active:scale-[0.99] active:bg-slate-50",
                    )}
                    style={{ minHeight: 64 }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-slate-900">
                        <UserRound className="h-4 w-4 text-blue-600" />
                        <span className="text-base font-semibold">
                          {trip.driverName ?? "נהג לא ידוע"}
                        </span>
                        {trip.isWomenOnly && (
                          <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-600">
                            <Shield className="h-3 w-3" />
                            נשים בלבד
                          </span>
                        )}
                      </div>
                      <span className="text-sm font-semibold text-blue-600">
                        {trip.fee ? `${trip.fee} ₪` : "חינם"}
                      </span>
                    </div>
                    <div className="mt-2 flex items-center gap-3 text-xs text-slate-600">
                      <div className="flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-emerald-500" />
                        <span>{trip.originAddress ?? "מוצא"}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Route className="h-3.5 w-3.5 text-rose-500" />
                        <span>{trip.destinationAddress ?? "יעד"}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-slate-500" />
                        <span>
                          {new Date(trip.departureTime).toLocaleString(
                            "he-IL",
                            {
                              weekday: "long",
                              day: "2-digit",
                              month: "long",
                              hour: "2-digit",
                              minute: "2-digit",
                            },
                          )}
                        </span>
                      </div>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                      <span>מקומות פנויים: {trip.seatsRemaining}</span>
                      <Button
                        variant="ghost"
                        className="h-9 px-3 text-blue-600 hover:bg-blue-50"
                      >
                        להצגת פרטים
                      </Button>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

export default RelevantTripsDrawer;
